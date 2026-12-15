import { Sample } from '../domain/sample.entity';

/**
 * Contrato de persistencia. El servicio depende de esta abstracción,
 * por lo que se puede cambiar a una base de datos sin tocar las APIs.
 */
export abstract class SamplesRepository {
  /** Devuelve todas las muestras. */
  abstract findAll(): Sample[];

  /** Busca por identificador; `undefined` si no existe. */
  abstract findById(id: string): Sample | undefined;

  /** Inserta o reemplaza una muestra. */
  abstract save(sample: Sample): Sample;

  /** Elimina una muestra por identificador. */
  abstract delete(id: string): void;
}
