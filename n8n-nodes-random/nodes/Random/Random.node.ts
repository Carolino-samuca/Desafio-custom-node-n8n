import {
  IExecuteFunctions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
  NodeConnectionType,
} from 'n8n-workflow';
export class Random implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Random',
    name: 'random',
    icon: 'file:random.svg',
    group: ['helpers'],
    version: 1,
    description: 'Gera um número aleatório real (true random) usando a API do Random.org',
    defaults: {
      name: 'Random',
    },
    inputs: [NodeConnectionType.Main],
    outputs: [NodeConnectionType.Main],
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

async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
  const items = this.getInputData();
  const returnData: INodeExecutionData[] = [];

  for (let i = 0; i < items.length; i++) {
    try {
      const min = this.getNodeParameter('min', i, 1) as number;
      const max = this.getNodeParameter('max', i, 100) as number;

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

      const status: number | undefined =
        (resp as any).statusCode ?? (resp as any).status;
      const headers: Record<string, any> =
        (resp as any).headers ?? {};

      let text: unknown =
        (resp as any).body ?? (resp as any).data ?? (typeof resp === 'string' ? resp : '');

      if (typeof text !== 'string') {
        try {
          text = String(text ?? '');
        } catch {
          text = '';
        }
      }

      if (status && status >= 400) {
        throw new Error(`HTTP ${status} da API do random.org: ${(text as string).slice(0, 120)}`);
      }

      const ctype = String(headers['content-type'] ?? headers['Content-Type'] ?? '').toLowerCase();
      const looksHtml = (text as string).trim().startsWith('<') || ctype.includes('html');

      if (!text || looksHtml) {
        throw new Error('Resposta inesperada da API do random.org (HTML/sem corpo). Tente novamente em alguns segundos.');
      }

      const randomNumber = Number.parseInt((text as string).trim(), 10);
      if (Number.isNaN(randomNumber)) {
        throw new Error(`Não foi possível interpretar o número retornado: "${(text as string).slice(0, 80)}"`);
      }

      returnData.push({ json: { random: randomNumber } });
    } catch (error: any) {
      if (this.continueOnFail()) {
        returnData.push({
          json: { error: error.message ?? String(error) },
          pairedItem: { item: i },
        });
      } else {
        throw error;
      }
    }
  }

  return [returnData];
}
}