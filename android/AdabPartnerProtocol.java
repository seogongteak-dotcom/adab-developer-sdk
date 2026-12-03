package work.adab.partner;

/** Small Android-only contract. Request and reply payloads contain primitives only. */
public final class AdabPartnerProtocol {
    public static final String ACTION = "work.adab.partner.BIND_V1";
    public static final int VERSION = 1;
    public static final int DESCRIBE = 1;
    public static final int INSPECT = 2;
    public static final int SIMULATE = 3;
    public static final int READ_DENSITY = 4;
    public static final int COMPARE_AND_SET_DENSITY = 5;
    public static final int REPLY = 100;
    public static final int CAP_INSPECT = 1;
    public static final int CAP_SIMULATE = 2;
    public static final int CAP_DENSITY = 4;
    public static final int CAP_MASK = CAP_INSPECT | CAP_SIMULATE | CAP_DENSITY;
    public static final int OK = 1;
    public static final int UNKNOWN_TARGET = 2;
    public static final int UNAVAILABLE = 3;
    public static final int CONFLICT = 4;
    public static final int STATE_READY = 0;
    public static final int STATE_ATTENTION = 1;
    public static final int STATE_UNAVAILABLE = 2;

    private AdabPartnerProtocol() {}

    public static boolean validTarget(String value) {
        return value!=null && value.matches("[A-Za-z0-9_-]{1,48}");
    }

    public static boolean validState(int value) {
        return value>=STATE_READY && value<=STATE_UNAVAILABLE;
    }

    public static boolean validDensity(int value) {
        return value>=0 && value<=2;
    }
}
