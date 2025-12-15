import ical, { ICalCalendarMethod } from 'ical-generator';
import { marked } from 'marked';
import { Command } from 'commander';
import fs from 'fs';
import * as R from 'ramda';

const CALENDAR_NAME = 'GreenLight 2026';

R.pipe(
  getInputMarkdownFile,
  parseMarkdwonEvents,
  R.curry(createICal)(CALENDAR_NAME),
  R.curry(writeCalendarToFile)(`${CALENDAR_NAME}.ics`)
)();

/////////////// HELPERS ///////////////

/**
 * Get events from markdown file
 * @param {string} mdFile
 */
function parseMarkdwonEvents(mdFile) {
  const tokens = marked.lexer(mdFile);

  const events = [];
  let current = null;

  for (const token of tokens) {
    // New event
    if (token.type === 'heading' && token.depth === 1) {
      if (current) {
        events.push(current);
      }

      current = {
        start: null,
        end: null,
        summary: token.text,
        description: '',
        location: '',
        url: '',
      };
    }

    // Skip tokens until first heading
    if (!current) continue;

    // Metadata list
    if (token.type === 'list') {
      for (const item of token.items) {
        const text = item.text;

        if (text.startsWith('**Start:**')) {
          current.start = new Date(text.replace('**Start:**', '').trim());
        } else if (text.startsWith('**End:**')) {
          current.end = new Date(text.replace('**End:**', '').trim());
        } else if (text.startsWith('**Location:**')) {
          current.location = text.replace('**Location:**', '').trim();
        } else if (text.startsWith('**URL:**')) {
          current.url = text.replace('**URL:**', '').trim();
        }
      }
    }

    // Description paragraphs
    if (token.type === 'paragraph') {
      current.description += (current.description ? '\n\n' : '') + token.text;
    }
  }
  if (current) events.push(current);
  return events;
}

function createICal(calendarName, events) {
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

function getInputMarkdownFile() {
  const program = new Command();

  program.argument('<calendar.md>', 'Markdown file containing events').parse();

  const filePath = program.args[0];

  const md = fs.readFileSync(filePath, 'utf8');
  return md;
}

function writeCalendarToFile(filename, calendar) {
  fs.writeFileSync(filename, calendar.toString());
}
