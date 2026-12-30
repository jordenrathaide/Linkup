package com.linkup.coach;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import java.util.Calendar;

/** Shows the daily reminder and the "timer finished" notification. */
public class ReminderReceiver extends BroadcastReceiver {
    static final String DAILY = "com.linkup.coach.DAILY";
    static final String TIMER = "com.linkup.coach.TIMER";
    static final String CHANNEL = "coach";

    @Override
    public void onReceive(Context c, Intent intent) {
        String action = intent.getAction();
        if (TIMER.equals(action)) {
            show(c, 2, "Time is up", "Open LinkUp and tick it off.");
            return;
        }
        if (DAILY.equals(action)) {
            show(c, 1, "Your focus hour is ready", "Start with two pages. Reels can wait.");
        }
        scheduleDaily(c); // after a reminder, a reboot or an app update
    }

    static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("linkup", Context.MODE_PRIVATE);
    }

    private static PendingIntent pending(Context c, String action, int code) {
        Intent i = new Intent(c, ReminderReceiver.class).setAction(action);
        return PendingIntent.getBroadcast(c, code, i,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** days uses one digit per weekday: 1 = Sunday ... 7 = Saturday. */
    static void scheduleDaily(Context c) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        PendingIntent pi = pending(c, DAILY, 1);
        am.cancel(pi);
        SharedPreferences p = prefs(c);
        String days = p.getString("days", "");
        if (days.isEmpty()) return;
        Calendar next = Calendar.getInstance();
        next.set(Calendar.HOUR_OF_DAY, p.getInt("hour", 10));
        next.set(Calendar.MINUTE, p.getInt("minute", 0));
        next.set(Calendar.SECOND, 0);
        next.set(Calendar.MILLISECOND, 0);
        for (int n = 0; n < 8; n++) {
            boolean dayOn = days.contains(String.valueOf(next.get(Calendar.DAY_OF_WEEK)));
            if (dayOn && next.getTimeInMillis() > System.currentTimeMillis()) {
                am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next.getTimeInMillis(), pi);
                return;
            }
            next.add(Calendar.DAY_OF_YEAR, 1);
        }
    }

    static void scheduleTimer(Context c, long at) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        PendingIntent pi = pending(c, TIMER, 2);
        am.cancel(pi);
        if (at > 0) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
    }

    private static void show(Context c, int id, String title, String text) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel(
                CHANNEL, "Coach reminders", NotificationManager.IMPORTANCE_HIGH));
        PendingIntent open = PendingIntent.getActivity(c, 3,
                new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        nm.notify(id, new Notification.Builder(c, CHANNEL)
                .setSmallIcon(R.drawable.ic_stat)
                .setContentTitle(title)
                .setContentText(text)
                .setContentIntent(open)
                .setAutoCancel(true)
                .build());
    }
}
