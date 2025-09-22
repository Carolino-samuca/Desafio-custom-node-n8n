"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Random = void 0;
class Random {
    constructor() {
        this.description = {
            displayName: 'Random',
            name: 'random',
            icon: 'file:random.svg',
            group: ['helpers'],
            version: 1,
            description: 'Gera um número aleatório real (true random) usando a API do Random.org',
            defaults: {
                name: 'Random',
            },
            inputs: ["main"],
            outputs: ["main"],
            properties: [
                {
                    displayName: 'Operation',
                    name: 'operation',
                    type: 'options',
                    noDataExpression: true,
                    options: [
                        {
                            name: 'True Random Number Generator',
                            value: 'generate',
                            description: 'Gera um número aleatório real via API',
                            action: 'Gera um número aleatório',
                        },
                    ],
                    default: 'generate',
                },
                {
                    displayName: 'Min',
                    name: 'min',
                    type: 'number',
                    default: 1,
                    displayOptions: {
                        show: {
                            operation: ['generate'],
                        },
                    },
                    description: 'O valor mínimo (incluso) para o número aleatório',
                },
                {
                    displayName: 'Max',
                    name: 'max',
                    type: 'number',
                    default: 100,
                    displayOptions: {
                        show: {
                            operation: ['generate'],
                        },
                    },
                    description: 'O valor máximo (incluso) para o número aleatório',
                },
            ],
        };
    }
    async execute() {
        var _a, _b, _c, _d, _e, _f, _g;
        const items = this.getInputData();
        const returnData = [];
        for (let i = 0; i < items.length; i++) {
            try {
                const min = this.getNodeParameter('min', i, 1);
                const max = this.getNodeParameter('max', i, 100);
                if (!Number.isInteger(min) || !Number.isInteger(max)) {
                    throw new Error('Os parâmetros "min" e "max" devem ser inteiros.');
                }
                if (min > max) {
                    throw new Error('"min" não pode ser maior que "max".');
                }
                const url = `https://www.random.org/integers/?num=1&min=${min}&max=${max}&col=1&base=10&format=plain&rnd=new`;
                const resp = await this.helpers.httpRequest({
                    method: 'GET',
                    url,
                    json: false,
                    returnFullResponse: true,
                    headers: {
                        'User-Agent': 'n8n-custom-node/1.0 (+https://example.com/contact)',
                        'Accept': 'text/plain,*/*;q=0.8',
                    },
                    timeout: 10000,
                });
                const status = (_a = resp.statusCode) !== null && _a !== void 0 ? _a : resp.status;
                const headers = (_b = resp.headers) !== null && _b !== void 0 ? _b : {};
                let text = (_d = (_c = resp.body) !== null && _c !== void 0 ? _c : resp.data) !== null && _d !== void 0 ? _d : (typeof resp === 'string' ? resp : '');
                if (typeof text !== 'string') {
                    try {
                        text = String(text !== null && text !== void 0 ? text : '');
                    }
                    catch {
                        text = '';
                    }
                }
                if (status && status >= 400) {
                    throw new Error(`HTTP ${status} da API do random.org: ${text.slice(0, 120)}`);
                }
                const ctype = String((_f = (_e = headers['content-type']) !== null && _e !== void 0 ? _e : headers['Content-Type']) !== null && _f !== void 0 ? _f : '').toLowerCase();
                const looksHtml = text.trim().startsWith('<') || ctype.includes('html');
                if (!text || looksHtml) {
                    throw new Error('Resposta inesperada da API do random.org (HTML/sem corpo). Tente novamente em alguns segundos.');
                }
                const randomNumber = Number.parseInt(text.trim(), 10);
                if (Number.isNaN(randomNumber)) {
                    throw new Error(`Não foi possível interpretar o número retornado: "${text.slice(0, 80)}"`);
                }
                returnData.push({ json: { random: randomNumber } });
            }
            catch (error) {
                if (this.continueOnFail()) {
                    returnData.push({
                        json: { error: (_g = error.message) !== null && _g !== void 0 ? _g : String(error) },
                        pairedItem: { item: i },
                    });
                }
                else {
                    throw error;
                }
            }
        }
        return [returnData];
    }
}
exports.Random = Random;
//# sourceMappingURL=Random.node.js.map