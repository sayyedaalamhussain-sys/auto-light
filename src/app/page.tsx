'use client';

import { useState, useEffect } from 'react';
import { CldUploadWidget } from 'next-cloudinary';

interface Schedule {
  _id: string;
  startTime: string;
  endTime: string;
  pattern: string;
}

export default function Home() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [pattern, setPattern] = useState('Solid');
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  const fetchSchedules = async () => {
    const res = await fetch('/api/schedules');
    const data = await res.json();
    if (data.success) {
      setSchedules(data.data);
    }
  };

  useEffect(() => {
    fetchSchedules();
  }, []);

  const handleCreateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startTime || !endTime || !pattern) return;

    const res = await fetch('/api/schedules', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ startTime, endTime, pattern }),
    });

    if (res.ok) {
      setStartTime('');
      setEndTime('');
      setPattern('Solid');
      fetchSchedules();
    }
  };

  const handleDeleteSchedule = async (id: string) => {
    const res = await fetch('/api/schedules', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });

    if (res.ok) {
      fetchSchedules();
    }
  };

  return (
    <main className="min-h-screen bg-neutral-900 text-white p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-12">

        {/* Header Area */}
        <div className="flex items-center justify-between border-b border-neutral-700 pb-6">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
              IoT LED Manager
            </h1>
            <p className="text-neutral-400 mt-2">Manage device schedules and owner profile.</p>
          </div>

          <div className="flex flex-col items-center gap-3">
            {imageUrl ? (
              <img src={imageUrl} alt="Owner Profile" className="w-20 h-20 rounded-full object-cover border-2 border-emerald-500 shadow-lg shadow-emerald-500/20" />
            ) : (
              <div className="w-20 h-20 rounded-full bg-neutral-800 border-2 border-neutral-600 flex items-center justify-center shadow-inner">
                <span className="text-xs text-neutral-400">No Image</span>
              </div>
            )}
            <CldUploadWidget
              uploadPreset="ml_default" // The user needs to setup a Cloudinary unsigned preset
              onSuccess={(result: any) => {
                setImageUrl(result.info.secure_url);
              }}
            >
              {({ open }) => (
                <button
                  type="button"
                  onClick={() => open()}
                  className="text-xs bg-neutral-800 hover:bg-neutral-700 text-white px-3 py-1.5 rounded-md transition-colors border border-neutral-700"
                >
                  Upload Profile
                </button>
              )}
            </CldUploadWidget>
          </div>
        </div>

        {/* Setup Form */}
        <div className="bg-neutral-800/50 rounded-2xl p-6 border border-neutral-700/50 backdrop-blur-sm shadow-xl">
          <h2 className="text-xl font-semibold mb-6">Create New Schedule</h2>
          <form onSubmit={handleCreateSchedule} className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-neutral-400">Start Time</label>
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
                className="bg-neutral-900 border border-neutral-700 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 outline-none transition-all"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-neutral-400">End Time</label>
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
                className="bg-neutral-900 border border-neutral-700 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 outline-none transition-all"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-neutral-400">Pattern</label>
              <select
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                className="bg-neutral-900 border border-neutral-700 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 outline-none transition-all appearance-none"
              >
                <option value="Solid">Solid</option>
                <option value="Strobe">Strobe</option>
                <option value="Breathe">Breathe</option>
                <option value="Pulse">Pulse</option>
                <option value="Off">Off</option>
              </select>
            </div>

            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg text-sm w-full sm:w-auto px-5 py-2.5 text-center transition-all shadow-lg shadow-blue-600/20 active:scale-95 h-[42px]"
            >
              Add Schedule
            </button>
          </form>
        </div>

        {/* Existing Schedules */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Active Schedules</h2>
          {schedules.length === 0 ? (
            <p className="text-neutral-500 italic">No schedules defined yet. Add one above.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {schedules.map((schedule) => (
                <div key={schedule._id} className="bg-neutral-800 rounded-xl p-5 border border-neutral-700 relative overflow-hidden group hover:border-neutral-500 transition-colors">
                  <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>

                  <div className="flex justify-between items-start mb-3">
                    <span className="inline-flex items-center gap-1.5 py-1 px-2.5 rounded-md text-xs font-semibold bg-neutral-900 text-emerald-400 border border-neutral-700">
                      <div className={`w-2 h-2 rounded-full bg-emerald-400 ${schedule.pattern === 'Breathe' ? 'animate-pulse' :
                          schedule.pattern === 'Strobe' ? 'animate-ping' : ''
                        }`}></div>
                      {schedule.pattern}
                    </span>

                    <button
                      onClick={() => handleDeleteSchedule(schedule._id)}
                      className="text-neutral-500 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                      title="Delete Schedule"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                    </button>
                  </div>

                  <div className="flex items-center gap-3 text-neutral-300">
                    <div className="flex flex-col">
                      <span className="text-xs text-neutral-500">Start</span>
                      <span className="font-mono text-lg">{schedule.startTime}</span>
                    </div>
                    <span className="text-neutral-600 font-mono text-lg">→</span>
                    <div className="flex flex-col">
                      <span className="text-xs text-neutral-500">End</span>
                      <span className="font-mono text-lg">{schedule.endTime}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </main>
  );
}
