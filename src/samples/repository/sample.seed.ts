import { randomUUID } from 'node:crypto';
import { Sample } from '../domain/sample.entity';
import { SampleProperty, SampleStatus, Sector } from '../domain/sample.enums';

/** Datos de ejemplo cargados al iniciar el servidor. */
export const createSeedSamples = (): Sample[] => [
  {
    id: randomUUID(),
    title: 'Cristal azul del borde del cráter',
    description: 'Formación cristalina con emisión débil de radiación.',
    status: SampleStatus.Scanning,
    properties: [SampleProperty.Crystalline, SampleProperty.Radioactive],
    collectedAt: new Date('2026-11-02T14:30:00Z'),
    sector: Sector.CraterNorte,
  },
  {
    id: randomUUID(),
    title: 'Biopelícula subterránea',
    description: 'Película orgánica hallada a 40 m de profundidad.',
    status: SampleStatus.Quarantined,
    properties: [SampleProperty.Organic],
    collectedAt: new Date('2026-11-20T09:15:00Z'),
    sector: Sector.SubsueloAlpha,
  },
];
