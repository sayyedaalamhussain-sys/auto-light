import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Schedule from '@/models/Schedule';

export async function GET() {
    try {
        await dbConnect();
        const schedules = await Schedule.find({}).sort({ startTime: 1 });
        return NextResponse.json({ success: true, data: schedules });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to fetch schedules' }, { status: 500 });
    }
}

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        await dbConnect();
        const schedule = await Schedule.create(body);
        return NextResponse.json({ success: true, data: schedule }, { status: 201 });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to create schedule' }, { status: 400 });
    }
}

export async function DELETE(req: NextRequest) {
    try {
        const body = await req.json();
        const { id } = body;
        await dbConnect();
        const deletedSchedule = await Schedule.findByIdAndDelete(id);
        if (!deletedSchedule) {
            return NextResponse.json({ success: false, error: 'Schedule not found' }, { status: 404 });
        }
        return NextResponse.json({ success: true, data: {} }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to delete schedule' }, { status: 400 });
    }
}
