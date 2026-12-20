import * as migration_20261220_200617_initial from './20261220_200617_initial';

export const migrations = [
  {
    up: migration_20261220_200617_initial.up,
    down: migration_20261220_200617_initial.down,
    name: '20261220_200617_initial'
  },
];
