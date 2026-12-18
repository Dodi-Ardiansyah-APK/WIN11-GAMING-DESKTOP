package id.dodi.win11gaming;

import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ResolveInfo;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.List;

@CapacitorPlugin(name = "AppBridge")
public class AppBridgePlugin extends Plugin {

    @PluginMethod
    public void listApps(PluginCall call) {
        PackageManager pm = getContext().getPackageManager();

        Intent intent = new Intent(Intent.ACTION_MAIN);
        intent.addCategory(Intent.CATEGORY_LAUNCHER);

        List<ResolveInfo> results =
            pm.queryIntentActivities(intent, 0);

        JSArray apps = new JSArray();

        for (ResolveInfo info : results) {
            if (info.activityInfo == null) continue;

            JSObject app = new JSObject();
            app.put("name", info.loadLabel(pm).toString());
            app.put("packageName", info.activityInfo.packageName);
            apps.put(app);
        }

        JSObject response = new JSObject();
        response.put("apps", apps);
        call.resolve(response);
    }

    @PluginMethod
    public void launchApp(PluginCall call) {
        String packageName = call.getString("packageName");

        if (packageName == null || packageName.trim().isEmpty()) {
            call.reject("Nama paket aplikasi kosong");
            return;
        }

        PackageManager pm = getContext().getPackageManager();
        Intent launchIntent = pm.getLaunchIntentForPackage(packageName);

        if (launchIntent == null) {
            call.reject("Aplikasi tidak bisa dibuka");
            return;
        }

        launchIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);

        try {
            getContext().startActivity(launchIntent);
            call.resolve();
        } catch (Exception e) {
            call.reject("Gagal membuka aplikasi: " + e.getMessage());
        }
    }
}
