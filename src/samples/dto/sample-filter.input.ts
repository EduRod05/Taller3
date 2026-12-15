import { Field, InputType } from '@nestjs/graphql';
import { IsEnum, IsOptional } from 'class-validator';
import { SampleProperty, SampleStatus, Sector } from '../domain/sample.enums';

/** Filtros opcionales para consultar muestras. */
@InputType()
export class SampleFilterInput {
  @Field(() => SampleStatus, { nullable: true })
  @IsOptional()
  @IsEnum(SampleStatus)
  status?: SampleStatus;

  @Field(() => Sector, { nullable: true })
  @IsOptional()
  @IsEnum(Sector)
  sector?: Sector;

  @Field(() => SampleProperty, { nullable: true })
  @IsOptional()
  @IsEnum(SampleProperty)
  property?: SampleProperty;
}
