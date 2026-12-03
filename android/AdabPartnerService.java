package work.adab.partner;

import android.app.Service;
import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.IBinder;
import android.os.Message;
import android.os.Messenger;
import android.os.RemoteException;
import android.os.SystemClock;
import java.util.UUID;
import static work.adab.partner.AdabPartnerProtocol.*;

/** Base class for a cooperating app. Override the operations with bounded local work. */
public abstract class AdabPartnerService extends Service {
    private HandlerThread worker;
    private Messenger messenger;

    protected abstract String bridgePackage();
    protected abstract String bridgeCurrentSignerSha256();
    protected abstract int capabilities();
    protected abstract Snapshot inspect(String target);
    protected abstract Simulation simulate(String target,int scenario);
    protected Density readDensity(String target) { return null; }
    protected DensityChange compareAndSetDensity(String target,Density expected,int desired,long deadline) {
        return new DensityChange(UNAVAILABLE,null);
    }

    public record Snapshot(int state,long revision) {}
    public record Simulation(int projectedState,long basisRevision) {}
    public record Density(int value,long revision) {}
    public record DensityChange(int status,Density current) {}

    @Override public final void onCreate() {
        super.onCreate();
        worker = new HandlerThread("adab-partner-service");
        worker.start();
        messenger = new Messenger(new Handler(worker.getLooper(),message -> { receive(message); return true; }));
    }

    @Override public final IBinder onBind(Intent intent) {
        return intent!=null && ACTION.equals(intent.getAction()) ? messenger.getBinder() : null;
    }

    @Override public void onDestroy() {
        worker.quitSafely();
        super.onDestroy();
    }

    private void receive(Message request) {
        if (request.replyTo==null || request.arg1!=VERSION || !trustedBridge(request.sendingUid)) return;
        Bundle data = request.getData();
        String nonce;
        try {
            nonce = data.getString("nonce");
            if (nonce==null || nonce.length()!=36 || !UUID.fromString(nonce).toString().equals(nonce)) return;
        } catch (RuntimeException invalid) { return; }
        var payload = new Bundle();
        payload.putString("nonce",nonce);
        int result;
        try { result = dispatch(request.what,data,payload); }
        catch (RuntimeException unavailable) { result = UNAVAILABLE; }
        var response = Message.obtain(null,REPLY,VERSION,result);
        response.setData(payload);
        try { request.replyTo.send(response); }
        catch (RemoteException ignored) { /* Client may have disconnected. */ }
    }

    private boolean trustedBridge(int sendingUid) {
        String signer = bridgeCurrentSignerSha256();
        if (signer==null || !signer.matches("[a-f0-9]{64}")) return false;
        var identity = AdabPartnerIdentity.read(getPackageManager(),bridgePackage());
        return identity!=null && identity.uid()==sendingUid && signer.equals(identity.sha256());
    }

    private int dispatch(int action,Bundle input,Bundle output) {
        int supported = capabilities() & CAP_MASK;
        if (action==DESCRIBE) {
            output.putInt("capabilities",supported);
            return OK;
        }
        String target = input.getString("target");
        if (!validTarget(target)) return UNKNOWN_TARGET;
        if (action==INSPECT && (supported&CAP_INSPECT)!=0) {
            var result = inspect(target);
            if (result==null) return UNKNOWN_TARGET;
            if (!validState(result.state()) || result.revision()<0) return UNAVAILABLE;
            output.putInt("state",result.state());
            output.putLong("revision",result.revision());
            return OK;
        }
        if (action==SIMULATE && (supported&(CAP_INSPECT|CAP_SIMULATE))==(CAP_INSPECT|CAP_SIMULATE)) {
            int scenario = input.getInt("scenario",-1);
            if (scenario<0 || scenario>2) return UNAVAILABLE;
            var result = simulate(target,scenario);
            if (result==null) return UNKNOWN_TARGET;
            if (!validState(result.projectedState()) || result.basisRevision()<0) return UNAVAILABLE;
            output.putInt("state",result.projectedState());
            output.putLong("revision",result.basisRevision());
            return OK;
        }
        if ((action==READ_DENSITY || action==COMPARE_AND_SET_DENSITY) && (supported&CAP_DENSITY)!=0) {
            Density density;
            if (action==READ_DENSITY) {
                density = readDensity(target);
                if (density==null) return UNKNOWN_TARGET;
            } else {
                int value = input.getInt("expected",-1);
                long revision = input.getLong("revision",-1);
                int desired = input.getInt("desired",-1);
                long deadline = input.getLong("deadline",-1);
                if (!validDensity(value) || !validDensity(desired) || value==desired || revision<0 || revision==Long.MAX_VALUE
                        || deadline<=SystemClock.elapsedRealtime() || deadline-SystemClock.elapsedRealtime()>5000) return UNAVAILABLE;
                var changed = compareAndSetDensity(target,new Density(value,revision),desired,deadline);
                if (changed==null) return UNAVAILABLE;
                if (changed.status()==CONFLICT || changed.status()==UNKNOWN_TARGET) return changed.status();
                density = changed.current();
                if (changed.status()!=OK || density==null || density.value()!=desired || density.revision()!=revision+1) return UNAVAILABLE;
            }
            if (!validDensity(density.value()) || density.revision()<0) return UNAVAILABLE;
            output.putInt("state",density.value());
            output.putLong("revision",density.revision());
            return OK;
        }
        return UNAVAILABLE;
    }
}
