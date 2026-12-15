import { Field, GraphQLISODateTime, ID, ObjectType } from '@nestjs/graphql';
import { SampleProperty, SampleStatus, Sector } from './sample.enums';

/** Muestra geológica o anomalía biológica catalogada. */
@ObjectType()
export class Sample {
  /** Identificador único (UUID v4). */
  @Field(() => ID)
  id: string;

  @Field()
  title: string;

  @Field()
  description: string;

  @Field(() => SampleStatus)
  status: SampleStatus;

  @Field(() => [SampleProperty])
  properties: SampleProperty[];

  /** Fecha en la que se recolectó la muestra. */
  @Field(() => GraphQLISODateTime)
  collectedAt: Date;

  @Field(() => Sector)
  sector: Sector;
}
