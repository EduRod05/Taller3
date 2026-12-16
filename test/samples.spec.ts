import { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { configureApp } from '../src/app.setup';

/** Pruebas de extremo a extremo de ambas APIs. */
describe('Muestras (REST y GraphQL)', () => {
  let app: NestExpressApplication;
  const http = () => request(app.getHttpServer());
  const graphql = (query: string, variables?: object) =>
    http().post('/graphql').send({ query, variables });

  const valid = {
    title: 'Muestra de prueba',
    description: 'Descripción',
    collectedAt: '2026-01-10',
    sector: 'Zona Abisal',
  };

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = module.createNestApplication<NestExpressApplication>({ logger: false });
    configureApp(app);
    await app.init();
  });

  afterAll(() => app.close());

  it('REST: crea, consulta, edita y elimina', async () => {
    const created = await http().post('/api/samples').send(valid).expect(201);
    const url = `/api/samples/${created.body.id}`;
    expect(created.body.status).toBe('Quarantined');

    await http().get(url).expect(200);
    const edited = await http().patch(url).send({ status: 'Cataloged' }).expect(200);
    expect(edited.body).toMatchObject({ status: 'Cataloged', title: valid.title });
    await http().delete(url).expect(204);
    await http().get(url).expect(404);
  });

  it('REST: filtra por sector y propiedad', async () => {
    const response = await http()
      .get('/api/samples')
      .query({ sector: 'Cráter Norte', property: 'Radioactive' })
      .expect(200);
    expect(response.body).toHaveLength(1);
  });

  it('REST: rechaza datos inválidos', async () => {
    const invalid = [
      {},
      { ...valid, title: '   ' },
      { ...valid, status: 'Lost' },
      { ...valid, status: null },
      { ...valid, properties: ['Organic', 'Organic'] },
      { ...valid, collectedAt: '2999-01-01' },
      { ...valid, extra: true },
    ];
    for (const body of invalid) {
      await http().post('/api/samples').send(body).expect(400);
    }
    const { body } = await http().get('/api/samples');
    await http().patch(`/api/samples/${body[0].id}`).send({ title: null }).expect(400);
    await http().get('/api/samples/abc').expect(400);
    await http()
      .post('/api/samples')
      .set('Content-Type', 'application/json')
      .send('{mal')
      .expect(400);
  });

  it('GraphQL: crea, consulta, edita y elimina', async () => {
    const created = await graphql(
      `mutation($input: CreateSampleInput!) { createSample(input: $input) { id status sector } }`,
      { input: { ...valid, sector: 'ZonaAbisal' } },
    );
    expect(created.body.errors).toBeUndefined();
    const { id } = created.body.data.createSample;

    const edited = await graphql(
      `mutation($id: ID!) { updateSample(id: $id, input: { status: Scanning }) { status title } }`,
      { id },
    );
    expect(edited.body.data.updateSample).toEqual({ status: 'Scanning', title: valid.title });

    const list = await graphql('{ samples(filter: { status: Scanning, sector: ZonaAbisal }) { id } }');
    expect(list.body.data.samples).toEqual([{ id }]);

    await graphql(`mutation($id: ID!) { removeSample(id: $id) { id } }`, { id });
    const missing = await graphql(`query($id: ID!) { sample(id: $id) { id } }`, { id });
    expect(missing.body.errors[0].message).toContain('No existe');
  });

  it('GraphQL: valida las entradas', async () => {
    const response = await graphql(
      `mutation($input: CreateSampleInput!) { createSample(input: $input) { id } }`,
      { input: { ...valid, title: '', sector: 'ZonaAbisal' } },
    );
    expect(response.body.errors).toBeDefined();
  });

  it('sirve la interfaz web', async () => {
    const response = await http().get('/').expect(200);
    expect(response.text).toContain('Catálogo de muestras');
  });
});
