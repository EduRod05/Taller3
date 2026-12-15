import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { Audit, AuditAction } from '../common/aspects/audit.decorator';
import { Sample } from './domain/sample.entity';
import { CreateSampleInput } from './dto/create-sample.input';
import { SampleFilterInput } from './dto/sample-filter.input';
import { UpdateSampleInput } from './dto/update-sample.input';
import { SamplesService } from './samples.service';

/** API REST de muestras, bajo `/api/samples`. */
@Controller('api/samples')
export class SamplesController {
  constructor(private readonly service: SamplesService) {}

  /** `GET /api/samples?status=&sector=&property=` */
  @Get()
  findAll(@Query() filter: SampleFilterInput): Sample[] {
    return this.service.findAll(filter);
  }

  /** `GET /api/samples/:id` */
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string): Sample {
    return this.service.findOne(id);
  }

  /** `POST /api/samples` */
  @Post()
  @Audit(AuditAction.Create)
  create(@Body() input: CreateSampleInput): Sample {
    return this.service.create(input);
  }

  /** `PATCH /api/samples/:id` */
  @Patch(':id')
  @Audit(AuditAction.Update)
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() changes: UpdateSampleInput,
  ): Sample {
    return this.service.update(id, changes);
  }

  /** `DELETE /api/samples/:id` (responde 204 sin cuerpo). */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Audit(AuditAction.Delete)
  remove(@Param('id', ParseUUIDPipe) id: string): void {
    this.service.remove(id);
  }
}
