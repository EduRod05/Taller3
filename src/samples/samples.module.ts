import { Module } from '@nestjs/common';
import { InMemorySamplesRepository } from './repository/in-memory-samples.repository';
import { SamplesRepository } from './repository/samples.repository';
import { SamplesController } from './samples.controller';
import { SamplesResolver } from './samples.resolver';
import { SamplesService } from './samples.service';

/** Módulo de dominio: muestras planetarias. */
@Module({
  controllers: [SamplesController],
  providers: [
    SamplesService,
    SamplesResolver,
    { provide: SamplesRepository, useClass: InMemorySamplesRepository },
  ],
})
export class SamplesModule {}
