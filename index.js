import { parseYamlEvents, createICal } from './calendar.js';
import { Command } from 'commander';
import fs from 'fs';

function writeCalendarToFile(filename, calendar) {
  fs.writeFileSync(filename, calendar.toString());
}

function getInputFile() {
  const program = new Command();
  program.argument('<calendar.yaml>', 'YAML file containing events').parse();
  // check if the file exists and is a yaml file
  const filePath = program.args[0];
  if (!fs.existsSync(filePath)) {
    console.error(`File not found: ${filePath}`);
    process.exit(1);
  }
  if (!filePath.endsWith('.yaml') && !filePath.endsWith('.yml')) {
    console.error(`Invalid file type. Please provide a YAML file.`);
    process.exit(1);
  }
  return fs.readFileSync(filePath, 'utf8');
}

// read file
const fileContents = getInputFile();
const eventsData = parseYamlEvents(fileContents);

const calendarName = eventsData.calendarName || 'My Calendar';
const calendar = createICal(calendarName, eventsData.events);
writeCalendarToFile(`${calendarName}.ics`, calendar);
