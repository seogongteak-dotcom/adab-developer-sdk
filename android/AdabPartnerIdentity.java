package work.adab.partner;

import android.content.pm.PackageManager;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;

/** Use the current APK signer, so updates and signing rotation can require explicit reapproval. */
public record AdabPartnerIdentity(String packageName,String sha256,long version,long installed,int uid) {
    public static AdabPartnerIdentity read(PackageManager packages,String name) {
        try {
            var info = packages.getPackageInfo(name,PackageManager.PackageInfoFlags.of(PackageManager.GET_SIGNING_CERTIFICATES));
            if (info.applicationInfo==null || !info.applicationInfo.enabled || info.signingInfo==null) return null;
            var signers = info.signingInfo.getApkContentsSigners();
            if (signers==null || signers.length!=1) return null;
            var digest = MessageDigest.getInstance("SHA-256").digest(signers[0].toByteArray());
            return new AdabPartnerIdentity(name,HexFormat.of().formatHex(digest),info.getLongVersionCode(),
                    info.firstInstallTime,info.applicationInfo.uid);
        } catch (PackageManager.NameNotFoundException | NoSuchAlgorithmException | SecurityException invalid) {
            return null;
        }
    }
}
