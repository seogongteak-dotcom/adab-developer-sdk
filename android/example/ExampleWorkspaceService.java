package work.adab.partner.example;

import android.content.pm.PackageManager;
import work.adab.partner.AdabPartnerService;
import static work.adab.partner.AdabPartnerProtocol.*;

/** Sample local work queue integration. The simulator does not write the stored queue. */
public final class ExampleWorkspaceService extends AdabPartnerService {
    @Override protected String bridgePackage() { return bridgeMetadata("work.adab.partner.BRIDGE_PACKAGE"); }

    @Override protected String bridgeCurrentSignerSha256() { return bridgeMetadata("work.adab.partner.BRIDGE_CERT"); }

    private String bridgeMetadata(String key) {
        try {
            var info = getPackageManager().getApplicationInfo(getPackageName(),PackageManager.GET_META_DATA);
            return info.metaData==null ? null : info.metaData.getString(key);
        } catch (PackageManager.NameNotFoundException unavailable) {
            return null;
        }
    }

    @Override protected int capabilities() { return CAP_INSPECT | CAP_SIMULATE | CAP_DENSITY; }

    private static final Object DENSITY_LOCK = new Object();

    @Override protected Density readDensity(String target) {
        if (!"workspace".equals(target)) return null;
        synchronized (DENSITY_LOCK) { return storedDensity(); }
    }

    @Override protected DensityChange compareAndSetDensity(String target,Density expected,int desired,long deadline) {
        if (!"workspace".equals(target)) return new DensityChange(UNKNOWN_TARGET,null);
        synchronized (DENSITY_LOCK) {
            if (!expected.equals(storedDensity())) return new DensityChange(CONFLICT,null);
            if (android.os.SystemClock.elapsedRealtime()>=deadline) return new DensityChange(UNAVAILABLE,null);
            var next = new Density(desired,expected.revision()+1);
            boolean saved = getSharedPreferences("example_workspace_view",MODE_PRIVATE).edit()
                    .putInt("density",next.value()).putLong("revision",next.revision()).commit();
            return new DensityChange(saved ? OK : UNAVAILABLE,saved ? next : null);
        }
    }

    private Density storedDensity() {
        var settings = getSharedPreferences("example_workspace_view",MODE_PRIVATE).getAll();
        int value = settings.get("density") instanceof Integer stored ? stored : 1;
        long revision = settings.get("revision") instanceof Long stored ? stored : 0;
        return new Density(value,revision);
    }

    @Override protected Snapshot inspect(String target) {
        if (!"workspace".equals(target)) return null;
        var queue = getSharedPreferences("example_local_queue",MODE_PRIVATE).getAll();
        long revision = queue.get("revision") instanceof Long value ? value : 0;
        int pending = queue.get("pending") instanceof Integer value ? value : 0;
        if (revision<0 || pending<0) return null;
        return new Snapshot(pending>=10 ? STATE_ATTENTION : STATE_READY,revision);
    }

    @Override protected Simulation simulate(String target,int scenario) {
        Snapshot before = inspect(target);
        if (before==null) return null;
        return new Simulation(switch (scenario) {
            case 0 -> before.state();
            case 1 -> STATE_READY;
            case 2 -> STATE_ATTENTION;
            default -> throw new IllegalArgumentException("Unsupported scenario");
        },before.revision());
    }
}
