/**
 * @file Clientes de las dos APIs. Ambos ofrecen la misma interfaz
 * (list, create, update, remove), por lo que la interfaz web no depende
 * del protocolo elegido.
 */

/** Nombres de sector en GraphQL y sus valores en REST. */
const SECTORS = {
  CraterNorte: 'Cráter Norte',
  SubsueloAlpha: 'Subsuelo Alpha',
  ZonaAbisal: 'Zona Abisal',
};

const FIELDS = 'id title description status properties collectedAt sector';

/** Cliente REST. */
const restApi = (() => {
  const request = async (path, method = 'GET', body) => {
    const response = await fetch(`/api/samples${path}`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    });
    if (response.status === 204) return null;
    const data = await response.json();
    if (!response.ok) throw new Error([data.message].flat().join(', '));
    return data;
  };

  return {
    list: (filter) => request(`?${new URLSearchParams(filter)}`),
    create: (input) => request('', 'POST', input),
    update: (id, input) => request(`/${id}`, 'PATCH', input),
    remove: (id) => request(`/${id}`, 'DELETE'),
  };
})();

/** Cliente GraphQL. Traduce los sectores entre nombre y valor. */
const graphqlApi = (() => {
  const request = async (query, variables) => {
    const response = await fetch('/graphql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, variables }),
    });
    const { data, errors } = await response.json();
    if (errors) {
      const messages = errors.map(
        (error) => error.extensions?.originalError?.message ?? error.message,
      );
      throw new Error(messages.flat().join(', '));
    }
    return data;
  };

  const toEnum = (value) =>
    Object.keys(SECTORS).find((name) => SECTORS[name] === value);
  const encode = (input) =>
    input.sector ? { ...input, sector: toEnum(input.sector) } : input;
  const decode = (sample) => ({ ...sample, sector: SECTORS[sample.sector] });

  return {
    async list(filter) {
      const data = await request(
        `query($filter: SampleFilterInput) { samples(filter: $filter) { ${FIELDS} } }`,
        { filter: encode(filter) },
      );
      return data.samples.map(decode);
    },
    create: (input) =>
      request(
        `mutation($input: CreateSampleInput!) { createSample(input: $input) { id } }`,
        { input: encode(input) },
      ),
    update: (id, input) =>
      request(
        `mutation($id: ID!, $input: UpdateSampleInput!) { updateSample(id: $id, input: $input) { id } }`,
        { id, input: encode(input) },
      ),
    remove: (id) =>
      request(`mutation($id: ID!) { removeSample(id: $id) { id } }`, { id }),
  };
})();
