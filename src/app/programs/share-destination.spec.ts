import { beforeEach, describe, expect, it } from 'vitest';
import { rememberShare, shareDestination, validLink } from './share-destination';

describe('Retorno a la rutina compartida', () => {
  beforeEach(() => sessionStorage.clear());
  it('solo guarda un token hexadecimal y lo consume al entrar', () => {
    const token = 'ab'.repeat(32);
    rememberShare(token);
    expect(shareDestination()).toBe('/r#' + token);
    expect(shareDestination()).toBe('/inicio');
  });
  it.each(['https://otro.test', '//otro.test', 'ab', null])('rechaza %s', value => {
    expect(validLink(value)).toBe(false);
    rememberShare(value);
    expect(shareDestination()).toBe('/inicio');
  });
});
