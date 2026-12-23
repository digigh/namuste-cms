import * as migration_20261220_200617_initial from './20261220_200617_initial';
import * as migration_20261223_124612_add_leads_captured from './20261223_124612_add_leads_captured';

export const migrations = [
  {
    up: migration_20261220_200617_initial.up,
    down: migration_20261220_200617_initial.down,
    name: '20261220_200617_initial',
  },
  {
    up: migration_20261223_124612_add_leads_captured.up,
    down: migration_20261223_124612_add_leads_captured.down,
    name: '20261223_124612_add_leads_captured'
  },
];
