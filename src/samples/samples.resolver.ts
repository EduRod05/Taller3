import { ParseUUIDPipe } from '@nestjs/common';
import { Args, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { Audit, AuditAction } from '../common/aspects/audit.decorator';
import { Sample } from './domain/sample.entity';
import { CreateSampleInput } from './dto/create-sample.input';
import { SampleFilterInput } from './dto/sample-filter.input';
import { UpdateSampleInput } from './dto/update-sample.input';
import { SamplesService } from './samples.service';

/** API GraphQL de muestras, en `/graphql`. */
@Resolver(() => Sample)
export class SamplesResolver {
  constructor(private readonly service: SamplesService) {}

  /** Lista muestras, con filtros opcionales. */
  @Query(() => [Sample], { name: 'samples' })
  findAll(
    @Args('filter', { nullable: true }) filter?: SampleFilterInput,
  ): Sample[] {
    return this.service.findAll(filter ?? {});
  }

  /** Consulta una muestra por id. */
  @Query(() => Sample, { name: 'sample' })
  findOne(@Args('id', { type: () => ID }, ParseUUIDPipe) id: string): Sample {
    return this.service.findOne(id);
  }

  /** Registra una muestra. */
  @Mutation(() => Sample)
  @Audit(AuditAction.Create)
  createSample(@Args('input') input: CreateSampleInput): Sample {
    return this.service.create(input);
  }

  /** Edita parcialmente una muestra. */
  @Mutation(() => Sample)
  @Audit(AuditAction.Update)
  updateSample(
    @Args('id', { type: () => ID }, ParseUUIDPipe) id: string,
    @Args('input') changes: UpdateSampleInput,
  ): Sample {
    return this.service.update(id, changes);
  }

  /** Elimina una muestra y devuelve sus datos. */
  @Mutation(() => Sample)
  @Audit(AuditAction.Delete)
  removeSample(@Args('id', { type: () => ID }, ParseUUIDPipe) id: string): Sample {
    return this.service.remove(id);
  }
}
