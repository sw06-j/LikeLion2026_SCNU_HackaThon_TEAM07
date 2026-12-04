import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, describe, test } from 'node:test';
import { createApp } from '../src/app.ts';
import { openDb } from '../src/db.ts';

let base = '';
let close: () => void;

before(async () => {
  const server = createApp(openDb(':memory:')).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://localhost:${(server.address() as AddressInfo).port}/api`;
  close = () => server.close();
});

after(() => close());

async function api(method: string, path: string, body?: unknown, token?: string) {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(base + path, {
    method,
    headers,
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
  const text = await res.text();
  return { status: res.status, data: text ? JSON.parse(text) : null };
}

const signup = (username: string, password = 'pass1234', nickname = '테스터') =>
  api('POST', '/auth/signup', { username, password, nickname });

describe('회원가입', () => {
  test('성공하면 201 과 토큰, 사용자 정보를 돌려준다', async () => {
    const { status, data } = await signup('Alice_01');
    assert.equal(status, 201);
    assert.equal(typeof data.token, 'string');
    assert.equal(data.user.username, 'alice_01'); // 소문자로 저장
    assert.equal(data.user.nickname, '테스터');
    assert.equal(data.user.password_hash, undefined);
  });

  test('같은 아이디(대소문자 무시)로 다시 가입하면 409', async () => {
    const { status, data } = await signup('ALICE_01');
    assert.equal(status, 409);
    assert.equal(data.code, 'USERNAME_TAKEN');
  });

  test('입력값이 형식에 맞지 않으면 400', async () => {
    for (const body of [
      { username: 'ab', password: 'pass1234', nickname: '닉네임' }, // 아이디 짧음
      { username: 'bad id!', password: 'pass1234', nickname: '닉네임' }, // 허용 안 되는 문자
      { username: 'bobbob', password: 'short1', nickname: '닉네임' }, // 비밀번호 짧음
      { username: 'bobbob', password: 'onlyletters', nickname: '닉네임' }, // 숫자 없음
      { username: 'bobbob', password: 'pass1234', nickname: ' ' }, // 닉네임 없음
      {},
    ]) {
      const { status, data } = await api('POST', '/auth/signup', body);
      assert.equal(status, 400, JSON.stringify(body));
      assert.equal(data.code, 'VALIDATION_ERROR');
    }
  });

  test('JSON 이 깨져 있으면 400', async () => {
    const { status, data } = await api('POST', '/auth/signup', '{bad json');
    assert.equal(status, 400);
    assert.equal(data.code, 'INVALID_JSON');
  });
});

describe('아이디 중복 확인', () => {
  test('사용 중이면 available=false, 아니면 true', async () => {
    assert.equal((await api('GET', '/auth/check-username?username=alice_01')).data.available, false);
    assert.equal((await api('GET', '/auth/check-username?username=nobody99')).data.available, true);
  });

  test('형식이 틀리면 400', async () => {
    assert.equal((await api('GET', '/auth/check-username?username=a')).status, 400);
  });
});

describe('로그인 / 내 정보', () => {
  test('올바른 아이디·비밀번호면 토큰 발급, /me 로 확인', async () => {
    const login = await api('POST', '/auth/login', { username: 'Alice_01', password: 'pass1234' });
    assert.equal(login.status, 200);
    const me = await api('GET', '/auth/me', undefined, login.data.token);
    assert.equal(me.status, 200);
    assert.equal(me.data.user.username, 'alice_01');
  });

  test('비밀번호가 틀리거나 없는 아이디면 401', async () => {
    const wrong = await api('POST', '/auth/login', { username: 'alice_01', password: 'wrong1234' });
    const none = await api('POST', '/auth/login', { username: 'ghost123', password: 'pass1234' });
    assert.equal(wrong.status, 401);
    assert.equal(none.status, 401);
    assert.equal(wrong.data.message, none.data.message); // 어느 쪽이 틀렸는지 알려주지 않음
  });

  test('토큰이 없거나 위조되면 /me 는 401', async () => {
    assert.equal((await api('GET', '/auth/me')).status, 401);
    assert.equal((await api('GET', '/auth/me', undefined, 'not-a-token')).status, 401);
  });
});

describe('비밀번호 변경 / 로그아웃 / 탈퇴', () => {
  test('비밀번호를 바꾸면 기존 토큰은 막히고 새 비밀번호로 로그인된다', async () => {
    const { data } = await signup('changer');
    const oldToken = data.token;

    const bad = await api('PATCH', '/auth/password', { currentPassword: 'nope1234', newPassword: 'newpass99' }, oldToken);
    assert.equal(bad.status, 400);
    assert.equal(bad.data.code, 'WRONG_PASSWORD');

    const ok = await api('PATCH', '/auth/password', { currentPassword: 'pass1234', newPassword: 'newpass99' }, oldToken);
    assert.equal(ok.status, 200);
    assert.equal((await api('GET', '/auth/me', undefined, oldToken)).status, 401);
    assert.equal((await api('GET', '/auth/me', undefined, ok.data.token)).status, 200);

    assert.equal((await api('POST', '/auth/login', { username: 'changer', password: 'pass1234' })).status, 401);
    assert.equal((await api('POST', '/auth/login', { username: 'changer', password: 'newpass99' })).status, 200);
  });

  test('로그아웃하면 그 토큰은 더 이상 쓸 수 없다', async () => {
    const { data } = await signup('leaver');
    assert.equal((await api('POST', '/auth/logout', undefined, data.token)).status, 204);
    assert.equal((await api('GET', '/auth/me', undefined, data.token)).status, 401);
  });

  test('탈퇴하면 로그인할 수 없고 아이디를 다시 쓸 수 있다', async () => {
    const { data } = await signup('quitter');
    assert.equal((await api('DELETE', '/auth/me', { password: 'wrong999' }, data.token)).status, 400);
    assert.equal((await api('DELETE', '/auth/me', { password: 'pass1234' }, data.token)).status, 204);
    assert.equal((await api('GET', '/auth/me', undefined, data.token)).status, 401);
    assert.equal((await api('POST', '/auth/login', { username: 'quitter', password: 'pass1234' })).status, 401);
    assert.equal((await api('GET', '/auth/check-username?username=quitter')).data.available, true);
  });
});

test('없는 API 는 404', async () => {
  const { status, data } = await api('GET', '/nope');
  assert.equal(status, 404);
  assert.equal(data.code, 'NOT_FOUND');
});
