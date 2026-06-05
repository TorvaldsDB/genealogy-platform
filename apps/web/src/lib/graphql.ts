export const AUTH_FIELDS = `
  token
  user {
    id
    email
  }
`;

export const PERSON_FIELDS = `
  id
  firstName
  lastName
  gender
  birthDate
  avatarUrl
  createdAt
  updatedAt
`;

export const LOGIN_MUTATION = `
  mutation Login($input: LoginInput!) {
    login(input: $input) {
      ${AUTH_FIELDS}
    }
  }
`;

export const REGISTER_MUTATION = `
  mutation Register($input: RegisterInput!) {
    register(input: $input) {
      ${AUTH_FIELDS}
    }
  }
`;

export const PERSONS_QUERY = `
  query Persons {
    persons {
      ${PERSON_FIELDS}
    }
  }
`;

export const PERSON_QUERY = `
  query Person($id: ID!) {
    person(id: $id) {
      ${PERSON_FIELDS}
      connectedPeople {
        ${PERSON_FIELDS}
      }
      relationships {
        id
        sourceId
        targetId
        relationType
        source {
          ${PERSON_FIELDS}
        }
        target {
          ${PERSON_FIELDS}
        }
      }
    }
  }
`;

export const GRAPH_QUERY = `
  query Graph($personId: ID!) {
    graph(personId: $personId) {
      nodes {
        data {
          id
          firstName
          lastName
          label
          avatarUrl
          gender
          birthDate
          focus
        }
      }
      edges {
        data {
          id
          source
          target
          type
          label
        }
      }
    }
  }
`;

export const CREATE_PERSON_MUTATION = `
  mutation CreatePerson($input: CreatePersonInput!) {
    createPerson(input: $input) {
      ${PERSON_FIELDS}
    }
  }
`;

export const UPDATE_PERSON_MUTATION = `
  mutation UpdatePerson($input: UpdatePersonInput!) {
    updatePerson(input: $input) {
      ${PERSON_FIELDS}
    }
  }
`;

export const CREATE_RELATIONSHIP_MUTATION = `
  mutation CreateRelationship($input: CreateRelationshipInput!) {
    createRelationship(input: $input) {
      id
      sourceId
      targetId
      relationType
      source {
        ${PERSON_FIELDS}
      }
      target {
        ${PERSON_FIELDS}
      }
    }
  }
`;

