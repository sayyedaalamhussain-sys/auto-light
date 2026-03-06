import mongoose from 'mongoose';

const ScheduleSchema = new mongoose.Schema({
    startTime: {
        type: String, // Stored as "HH:mm"
        required: [true, 'Please provide a start time'],
    },
    endTime: {
        type: String, // Stored as "HH:mm"
        required: [true, 'Please provide an end time'],
    },
    pattern: {
        type: String,
        enum: ['Solid', 'Strobe', 'Breathe', 'Pulse', 'Off'],
        default: 'Solid',
    },
}, { timestamps: true });

export default mongoose.models.Schedule || mongoose.model('Schedule', ScheduleSchema);
