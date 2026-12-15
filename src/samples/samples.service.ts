import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { Sample } from './domain/sample.entity';
import { SampleStatus } from './domain/sample.enums';
import { CreateSampleInput } from './dto/create-sample.input';
import { SampleFilterInput } from './dto/sample-filter.input';
import { UpdateSampleInput } from './dto/update-sample.input';
import { SamplesRepository } from './repository/samples.repository';

/**
 * Lógica de negocio compartida por REST y GraphQL.
 * No registra logs ni valida formatos: esas preocupaciones
 * transversales las resuelven los aspectos.
 */
@Injectable()
export class SamplesService {
  constructor(private readonly repository: SamplesRepository) {}

  /**
   * Consulta las muestras que cumplen todos los filtros indicados.
   * @param filter Criterios opcionales.
   */
  findAll(filter: SampleFilterInput = {}): Sample[] {
    const { status, sector, property } = filter;
    return this.repository
      .findAll()
      .filter(
        (sample) =>
          (!status || sample.status === status) &&
          (!sector || sample.sector === sector) &&
          (!property || sample.properties.includes(property)),
      );
  }

  /**
   * Consulta una muestra.
   * @param id Identificador único.
   * @throws NotFoundException si no existe.
   */
  findOne(id: string): Sample {
    const sample = this.repository.findById(id);
    if (!sample) {
      throw new NotFoundException(`No existe la muestra con id ${id}`);
    }
    return sample;
  }

  /**
   * Registra una nueva muestra.
   * @param input Datos ya validados.
   * @returns La muestra con su identificador asignado.
   */
  create(input: CreateSampleInput): Sample {
    return this.repository.save({
      ...input,
      id: randomUUID(),
      status: input.status ?? SampleStatus.Quarantined,
      properties: input.properties ?? [],
    });
  }

  /**
   * Edita los campos enviados de una muestra.
   * @throws NotFoundException si no existe.
   */
  update(id: string, changes: UpdateSampleInput): Sample {
    const current = this.findOne(id);
    const definedChanges = Object.fromEntries(
      Object.entries(changes).filter(([, value]) => value !== undefined),
    );
    return this.repository.save({ ...current, ...definedChanges, id });
  }

  /**
   * Elimina una muestra.
   * @returns La muestra eliminada.
   * @throws NotFoundException si no existe.
   */
  remove(id: string): Sample {
    const sample = this.findOne(id);
    this.repository.delete(id);
    return sample;
  }
}
