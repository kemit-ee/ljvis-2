import { describe, expect, it } from 'vitest';
import { driverToTeammateSync } from './teammateSync';

const applied = (tachographTypeCode = '') => ({ spApplicability: 'RAKENDATAKSE', tachographTypeCode });

describe('driverToTeammateSync', () => {
  it('kannab üle märke „Rakendatakse" ja sõidumeeriku liigi, kuid mitte päevade arve', () => {
    const driver = { ...applied('TG1'), checkedDaysCount: '28', workDaysCount: '20', otherActivityDaysCount: '8' };
    expect(driverToTeammateSync(driver, undefined, undefined)).toEqual(applied('TG1'));
  });

  it('muud märget ega muude väljade muudatust üle ei kanna', () => {
    expect(driverToTeammateSync({ spApplicability: 'EI_RAKENDATA' }, undefined, undefined)).toEqual({});
    expect(driverToTeammateSync({ ...applied('TG1'), notes: 'x' }, applied('TG1'), { spApplicability: '' })).toEqual({});
  });

  it('järgib juhi vormi muudatust', () => {
    expect(driverToTeammateSync(applied('TG2'), applied('TG1'), applied('TG1'))).toEqual({ tachographTypeCode: 'TG2' });
    expect(driverToTeammateSync({ spApplicability: 'EI_RAKENDATA', tachographTypeCode: 'TG1' }, applied('TG1'), applied('TG1')))
      .toEqual({ spApplicability: '', tachographTypeCode: '' });
  });

  it('ei kirjuta üle ametniku enda sisestatud väärtust', () => {
    expect(driverToTeammateSync(applied('TG1'), undefined, { spApplicability: 'EI_KONTROLLITUD' })).toEqual({});
    expect(driverToTeammateSync(applied('TG2'), applied('TG1'), applied('TG3'))).toEqual({});
  });
});
