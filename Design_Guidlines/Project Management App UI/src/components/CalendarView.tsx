import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Header } from './Header';

interface CalendarViewProps {
  onNavigateToDashboard?: () => void;
}

export function CalendarView({ onNavigateToDashboard }: CalendarViewProps) {
  const handleTabChange = (tab: string) => {
    if (tab === 'Dashboard' && onNavigateToDashboard) {
      onNavigateToDashboard();
    }
  };

  const timeSlots = [
    '8:00 am',
    '9:00 am',
    '10:00 am',
    '11:00 am',
    '12:00 pm',
    '1:00 pm',
  ];

  const weekDays = [
    { day: 'Mon', date: 22 },
    { day: 'Tue', date: 23 },
    { day: 'Wed', date: 24 },
    { day: 'Thu', date: 25 },
    { day: 'Fri', date: 26 },
    { day: 'Sat', date: 27 },
  ];

  const events = [
    {
      title: 'Weekly Team Sync',
      subtitle: 'Discuss progress on projects',
      time: '9:00 am',
      day: 1, // Tuesday
      duration: 1,
      color: 'dark',
      avatars: 3,
    },
    {
      title: 'Onboarding Session',
      subtitle: 'Introduction for new hires',
      time: '10:00 am',
      day: 4, // Friday
      duration: 1,
      color: 'light',
      avatars: 2,
    },
    {
      title: 'Daily Meeting',
      subtitle: '12:00pm-01:00pm',
      time: '12:00 pm',
      day: 3, // Thursday
      duration: 1,
      color: 'yellow',
      avatars: 4,
    },
  ];

  return (
    <div className="min-h-screen bg-[#a8adb5] p-8">
      <div className="max-w-[1400px] mx-auto bg-gradient-to-br from-[#f5f1e8] via-[#fdfcf9] to-[#fef9e6] rounded-[32px] p-8 shadow-2xl">
        {/* Header */}
        <Header activeTab="Calendar" onTabChange={handleTabChange} />

        {/* Calendar Container */}
        <div className="bg-white/60 backdrop-blur-sm rounded-[32px] p-12">
          {/* Month Navigation */}
          <div className="flex items-center justify-center gap-32 mb-12">
            <button className="text-gray-400 hover:text-gray-600 transition-colors">
              August
            </button>
            <h2 className="text-2xl text-gray-900">September 2024</h2>
            <button className="text-gray-400 hover:text-gray-600 transition-colors">
              October
            </button>
          </div>

          {/* Calendar Grid */}
          <div className="relative">
            {/* Days Header */}
            <div className="grid grid-cols-[120px_repeat(6,1fr)] gap-0 mb-8">
              <div></div>
              {weekDays.map((day, index) => (
                <div key={index} className="text-center">
                  <div className="text-sm text-gray-500 mb-2">{day.day}</div>
                  <div className="text-lg text-gray-900">{day.date}</div>
                </div>
              ))}
            </div>

            {/* Time Grid */}
            <div className="relative">
              {/* Vertical dotted lines for each day */}
              <div className="absolute inset-0 grid grid-cols-[120px_repeat(6,1fr)] pointer-events-none">
                <div></div>
                {weekDays.map((_, index) => (
                  <div key={index} className="relative">
                    <div className="absolute left-1/2 top-0 bottom-0 w-px border-l-2 border-dotted border-gray-300"></div>
                  </div>
                ))}
              </div>

              {/* Time slots and events */}
              <div className="relative space-y-16">
                {timeSlots.map((time, timeIndex) => (
                  <div key={timeIndex} className="grid grid-cols-[120px_repeat(6,1fr)] gap-0 items-start">
                    {/* Time label */}
                    <div className="text-sm text-gray-600 pr-4">{time}</div>

                    {/* Day columns */}
                    {weekDays.map((_, dayIndex) => {
                      const event = events.find(
                        e => e.time === time && e.day === dayIndex
                      );

                      return (
                        <div key={dayIndex} className="relative px-2">
                          {event && (
                            <div
                              className={`rounded-3xl p-4 ${
                                event.color === 'dark'
                                  ? 'bg-[#2c2c2c] text-white'
                                  : event.color === 'yellow'
                                  ? 'bg-[#f4d03f] text-gray-900'
                                  : 'bg-white border-2 border-gray-200 text-gray-900'
                              }`}
                            >
                              <div className="mb-2">
                                <div className="text-sm mb-1">{event.title}</div>
                                <div
                                  className={`text-xs ${
                                    event.color === 'dark'
                                      ? 'text-gray-400'
                                      : 'text-gray-600'
                                  }`}
                                >
                                  {event.subtitle}
                                </div>
                              </div>
                              <div className="flex -space-x-2">
                                {Array.from({ length: event.avatars }).map((_, i) => (
                                  <div
                                    key={i}
                                    className="w-7 h-7 rounded-full bg-gray-300 border-2 border-white overflow-hidden"
                                  >
                                    <img
                                      src={`https://i.pravatar.cc/150?img=${i + 10}`}
                                      alt=""
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}