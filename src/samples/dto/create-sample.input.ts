import { Field, GraphQLISODateTime, InputType } from '@nestjs/graphql';
import { Transform, Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsString,
  MaxDate,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { SampleProperty, SampleStatus, Sector } from '../domain/sample.enums';

/** Elimina espacios sobrantes para no aceptar textos "vacíos". */
const trim = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

/**
 * Datos para registrar una muestra. La misma clase valida
 * el cuerpo REST y el argumento de la mutación GraphQL.
 */
@InputType()
export class CreateSampleInput {
  @Field()
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title: string;

  @Field()
  @Transform(trim)
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  description: string;

  /** Si se omite, la muestra ingresa en cuarentena. */
  @Field(() => SampleStatus, { nullable: true })
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(SampleStatus)
  status?: SampleStatus;

  @Field(() => [SampleProperty], { nullable: true })
  @ValidateIf((_, value) => value !== undefined)
  @IsArray()
  @ArrayUnique()
  @IsEnum(SampleProperty, { each: true })
  properties?: SampleProperty[];

  /** Fecha ISO 8601; no puede estar en el futuro. */
  @Field(() => GraphQLISODateTime)
  @Type(() => Date)
  @IsDate()
  @MaxDate(() => new Date(), { message: 'collectedAt no puede ser futura' })
  collectedAt: Date;

  @Field(() => Sector)
  @IsEnum(Sector)
  sector: Sector;
}
