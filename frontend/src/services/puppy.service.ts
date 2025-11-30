import { apolloClient } from './graphql';
import { GET_PUPPIES, GET_PUPPY, CREATE_PUPPY, UPDATE_PUPPY, DELETE_PUPPY } from '../graphql/queries';
import { CREATE_PUPPY as CREATE_MUTATION, UPDATE_PUPPY as UPDATE_MUTATION } from '../graphql/mutations';

export interface Puppy {
  id: string;
  name: string;
  breed: string;
  age: number;
  price: number;
  description: string;
  imageUrl?: string;
  videoUrl?: string;
  backgroundImageUrl?: string;
  available: boolean;
  videoAvailable: boolean;
}

export interface CreatePuppyRequest {
  name: string;
  breed: string;
  age: number;
  price: number;
  description: string;
  imageUrl?: string;
  available?: boolean;
}

export const puppyService = {
  getAll: async (): Promise<Puppy[]> => {
    const response = await apolloClient.query({
      query: GET_PUPPIES,
      fetchPolicy: 'network-only',
    });
    return response.data.puppies;
  },

  getById: async (id: string): Promise<Puppy> => {
    const response = await apolloClient.query({
      query: GET_PUPPY,
      variables: { id },
      fetchPolicy: 'network-only',
    });
    return response.data.puppy;
  },

  create: async (data: CreatePuppyRequest): Promise<Puppy> => {
    const response = await apolloClient.mutate({
      mutation: CREATE_MUTATION,
      variables: { input: data },
    });
    return response.data.createPuppy;
  },

  update: async (id: string, data: Partial<CreatePuppyRequest>): Promise<Puppy> => {
    const response = await apolloClient.mutate({
      mutation: UPDATE_MUTATION,
      variables: { id, input: data },
    });
    return response.data.updatePuppy;
  },

  delete: async (id: string): Promise<void> => {
    await apolloClient.mutate({
      mutation: DELETE_PUPPY,
      variables: { id },
    });
  },
};
