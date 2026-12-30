#!/usr/bin/env node

import { run_backup } from './backup';

process.exitCode = await run_backup(process.argv[2] ?? "config.json");
