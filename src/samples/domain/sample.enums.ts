import { registerEnumType } from '@nestjs/graphql';

/** Estado actual de una muestra dentro del flujo de la base científica. */
export enum SampleStatus {
  Quarantined = 'Quarantined',
  Scanning = 'Scanning',
  Cataloged = 'Cataloged',
  Decommissioned = 'Decommissioned',
}

/** Propiedades que los instrumentos pueden detectar en una muestra. */
export enum SampleProperty {
  Radioactive = 'Radioactive',
  Organic = 'Organic',
  Crystalline = 'Crystalline',
  Volatile = 'Volatile',
}

/**
 * Sector o bioma de exploración.
 * REST usa el valor (`"Cráter Norte"`) y GraphQL el nombre (`CraterNorte`).
 */
export enum Sector {
  CraterNorte = 'Cráter Norte',
  SubsueloAlpha = 'Subsuelo Alpha',
  ZonaAbisal = 'Zona Abisal',
}

registerEnumType(SampleStatus, { name: 'SampleStatus' });
registerEnumType(SampleProperty, { name: 'SampleProperty' });
registerEnumType(Sector, { name: 'Sector' });
