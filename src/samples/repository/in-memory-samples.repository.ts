import { Injectable } from '@nestjs/common';
import { Sample } from '../domain/sample.entity';
import { createSeedSamples } from './sample.seed';
import { SamplesRepository } from './samples.repository';

/** Implementación en memoria: los datos se reinician junto con el servidor. */
@Injectable()
export class InMemorySamplesRepository extends SamplesRepository {
  private readonly samples = new Map<string, Sample>(
    createSeedSamples().map((sample) => [sample.id, sample]),
  );

  findAll(): Sample[] {
    return [...this.samples.values()];
  }

  findById(id: string): Sample | undefined {
    return this.samples.get(id);
  }

  save(sample: Sample): Sample {
    this.samples.set(sample.id, sample);
    return sample;
  }

  delete(id: string): void {
    this.samples.delete(id);
  }
}
