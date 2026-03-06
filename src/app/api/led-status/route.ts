import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Schedule from '@/models/Schedule';

export const revalidate = 0; // Disable static caching for this poll endpoint

export async function GET() {
    try {
        await dbConnect();

        // Get the current time in HH:mm format for the timezone we desire.
        // Assuming the server uses UTC or a fixed timezone. Let's use UTC+5:30 (India Standard Time)
        // as was given in the environment but here we format it strictly properly.
        const now = new Date();
        // Use Intl.DateTimeFormat to force 'en-US' locale and 'Asia/Kolkata' timezone for reliable hh:mm extraction
        // Options: hour12: false for 24-hour time.
        const formatter = new Intl.DateTimeFormat('en-US', {
            timeZone: 'Asia/Kolkata', // Hardcoding to the user's timezone from context
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });

        // formatter.format(now) often produces things like "24:00" for midnight depending on node version, but typically `14:45`
        // Alternatively avoid Intl formatting issues by just doing this:
        const offset = 5.5 * 60 * 60 * 1000; // +5:30
        const localTime = new Date(now.getTime() + offset);
        const hh = String(localTime.getUTCHours()).padStart(2, '0');
        const mm = String(localTime.getUTCMinutes()).padStart(2, '0');
        const currentHHMM = `${hh}:${mm}`;

        // Find all schedules
        const schedules = await Schedule.find({});

        let activePattern = 'Solid'; // Default fallback pattern
        let isCurrentlyScheduled = false;

        // Evaluate which schedule is currently active
        for (const schedule of schedules) {
            const { startTime, endTime, pattern } = schedule;

            // Handle normal day (e.g., 08:00 to 17:00) vs night crossing (e.g., 22:00 to 06:00)
            let isActive = false;
            if (startTime <= endTime) {
                isActive = (currentHHMM >= startTime && currentHHMM <= endTime);
            } else {
                // Night shift
                isActive = (currentHHMM >= startTime || currentHHMM <= endTime);
            }

            if (isActive) {
                activePattern = pattern;
                isCurrentlyScheduled = true;
                break; // Stop at the first matching schedule (or implement priority logic later)
            }
        }

        if (!isCurrentlyScheduled) {
            activePattern = 'Off'; // If nothing is active, default back to Off or Solid depending on requirements
        }

        return NextResponse.json({ pattern: activePattern });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ error: 'Failed to evaluate LED status' }, { status: 500 });
    }
}
