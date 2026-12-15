import { InputType, PartialType } from '@nestjs/graphql';
import { CreateSampleInput } from './create-sample.input';

/**
 * Edición parcial de una muestra: solo se envían los campos a cambiar.
 * Un valor `null` explícito se rechaza.
 */
@InputType()
export class UpdateSampleInput extends PartialType(CreateSampleInput, {
  skipNullProperties: false,
}) {}
