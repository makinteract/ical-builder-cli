import yaml from 'js-yaml';
import ical, { ICalCalendarMethod } from 'ical-generator';
import { DateTime } from 'luxon';

export function parseYamlEvents(fileContents) {
  // parse YAML
  const data = yaml.load(fileContents);

  data.events = data.events.map((event) => {
    const tz = event.timezone || data.timezone || 'AoE';

    return {
      ...event,
      start: DateTime.fromISO(event.start).setZone(tz).toISO(),
      end: DateTime.fromISO(event.end).setZone(tz).toISO(),
    };
  });

  return data;
}

export function createICal(calendarName, events) {
  const calendar = ical({ name: calendarName });

  // A method is required for outlook to display event as an invitation
  calendar.method(ICalCalendarMethod.REQUEST);

  events.forEach((event) => {
    calendar.createEvent({
      start: event.start,
      end: event.end,
      summary: event.summary,
      description: event.description,
      location: event.location,
      url: event.url,
    });
  });
  return calendar;
}
