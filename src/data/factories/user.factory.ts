// src/data/factories/user.factory.ts
import { faker } from '@faker-js/faker';
import type { UserCredentials, UserData } from '../../types/test-data.types';

/** SauceDemo user types and their credentials */
const SAUCE_USERS = {
  standard: { username: 'standard_user', password: 'secret_sauce' },
  locked: { username: 'locked_out_user', password: 'secret_sauce' },
  problem: { username: 'problem_user', password: 'secret_sauce' },
  performance: { username: 'performance_glitch_user', password: 'secret_sauce' },
} as const;

export type SauceDemoUserType = keyof typeof SAUCE_USERS;

export const UserFactory = {
  /** Generate random credentials */
  credentials(): UserCredentials {
    return {
      username: faker.internet.username(),
      password: faker.internet.password({ length: 12 }),
    };
  },

  /** Get SauceDemo credentials for a specific user type */
  sauceDemoUser(type: SauceDemoUserType = 'standard'): UserCredentials {
    return SAUCE_USERS[type];
  },

  /** Generate a full user profile with random data */
  profile(): UserData {
    return {
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      email: faker.internet.email(),
      password: faker.internet.password({ length: 12 }),
    };
  },

  /** Generate multiple user profiles */
  profiles(count: number): UserData[] {
    return Array.from({ length: count }, () => UserFactory.profile());
  },
};
