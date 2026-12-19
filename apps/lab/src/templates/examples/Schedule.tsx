import { useState } from 'react';
import { Page } from '@ringkits/ui/basic';
import { Scheduler, type SchedulerEvent, type SchedulerView } from '@ringkits/ui/complex';
import { useStoredExample } from './shared';

const initial: SchedulerEvent[] = [
  {
    id: 'dispatch',
    title: '企业采购出库',
    start: '2026-11-25T02:00:00Z',
    end: '2026-11-25T03:00:00Z',
    allDay: false,
  },
  {
    id: 'review',
    title: '工作区改版评审',
    start: '2026-11-26T06:00:00Z',
    end: '2026-11-26T07:00:00Z',
    allDay: false,
  },
  { id: 'inbound', title: '桌面收纳补货', start: '2026-11-27', end: '2026-11-28', allDay: true },
];
const valid = (value: unknown): value is SchedulerEvent[] =>
  Array.isArray(value) &&
  value.every(
    (event) =>
      typeof event?.id === 'string' &&
      typeof event.title === 'string' &&
      typeof event.start === 'string' &&
      typeof event.end === 'string' &&
      typeof event.allDay === 'boolean',
  );
export function Schedule() {
  const [date, setDate] = useState('2026-11-25');
  const [view, setView] = useState<SchedulerView>('week');
  const [events, setEvents] = useStoredExample('ring-workspace-schedule-v1', initial, valid);
  return (
    <Page inset>
      <Page.Header title="排程" description="时间按本机时区显示" />
      <Page.Content>
        <Scheduler
          label="工作区排程"
          timeZone="local"
          events={events}
          date={date}
          view={view}
          onDateChange={setDate}
          onViewChange={setView}
          onEventChange={({ event }) =>
            setEvents((current) => current.map((item) => (item.id === event.id ? event : item)))
          }
        />
      </Page.Content>
    </Page>
  );
}
