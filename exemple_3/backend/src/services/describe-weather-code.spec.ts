import { describe, expect, it } from 'vitest';
import describeWeatherCode from './describe-weather-code';

describe('describeWeatherCode', () => {
    it.each([
        [0, 'clear'],
        [3, 'cloudy'],
        [45, 'fog'],
        [53, 'rain'],
        [63, 'rain'],
        [75, 'snow'],
        [95, 'thunderstorm']
    ])('should map code %i to condition %s', (code, condition) => {
        expect(describeWeatherCode(code).condition).toBe(condition);
    });

    it('should return a Portuguese description for a known code', () => {
        expect(describeWeatherCode(0).description).toBe('Céu limpo');
    });

    it('should return unknown for an unmapped code', () => {
        expect(describeWeatherCode(1234)).toEqual({
            condition: 'unknown',
            description: 'Condição desconhecida'
        });
    });
});
