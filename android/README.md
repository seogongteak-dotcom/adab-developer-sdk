# Android partner Binder example

The Java sources implement the ADAB v1 partner interface. They require Android API 36 to match the ADAB partner baseline. The example exposes workspace inspection, simulation, and a compare-and-set display-density preference. It authenticates each Binder call using the caller UID, package, and active signer certificate. It keeps workspace identifiers and data on the device.

Add the three SDK Java sources and adapt [ExampleWorkspaceService](example/ExampleWorkspaceService.java). Use your Android manifest merger placeholders for the approved bridge package and certificate fingerprint. Verify the package and current signing certificate through the bridge operator. The fingerprint is a 64-character lowercase SHA-256 digest.

```xml
<queries>
    <package android:name="${adabBridgePackage}" />
</queries>
<application>
    <meta-data android:name="work.adab.partner.BRIDGE_PACKAGE"
        android:value="${adabBridgePackage}" />
    <meta-data android:name="work.adab.partner.BRIDGE_CERT"
        android:value="${adabBridgeCertificateSha256}" />
    <service android:name="work.adab.partner.example.ExampleWorkspaceService"
        android:exported="true">
        <intent-filter>
            <action android:name="work.adab.partner.BIND_V1" />
        </intent-filter>
    </service>
</application>
```

The bridge operator and device owner must approve the partner service, signer and local target key. The example uses the target key `workspace`. Re-verify identity and approval when deploying a new signing certificate or package. Enforce freshness and scope inside the device handler before side effects. Android Binder integration and hosted Business API credential provisioning are separate steps.
