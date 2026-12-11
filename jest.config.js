/** Engine tests run in plain Node; UI tests can add the jest-expo preset later. */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
};
