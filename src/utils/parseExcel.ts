// parseFile.ts
import * as Excel from 'exceljs';
import { Stream } from 'stream';

export async function parseFile(data: Buffer): Promise<any[]> {
  const workbook = new Excel.Workbook();
  const readableStream = new Stream.PassThrough();
  readableStream.end(data);

  const worksheet = await workbook.xlsx.read(readableStream).then(() => workbook.getWorksheet(1));

  const parsedData = [];
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber !== 1) {
      parsedData.push({
        rowNumber,
        type: row.getCell('A').formula ? row.getCell('A').result : row.getCell('A').value,
        version: row.getCell('B').formula ? row.getCell('B').result : row.getCell('B').value,
        color: row.getCell('C').formula ? row.getCell('C').result : row.getCell('C').value,
        serialNumber: row.getCell('D').formula ? row.getCell('D').result : row.getCell('D').value,
        logo: row.getCell('E').formula ? row.getCell('E').result : row.getCell('E').value,
        chipRev: row.getCell('F').formula ? row.getCell('F').result : row.getCell('F').value,
        isNfc: (row.getCell('G').formula ? row.getCell('G').result : row.getCell('G').value) === "YES" ? "1" : "0",
        invoiceDate: row.getCell('H').formula ? row.getCell('H').result : row.getCell('H').value,
        invoiceNumber: row.getCell('I').formula ? row.getCell('I').result : row.getCell('I').value,
        url: row.getCell('J').formula ? row.getCell('J').result : row.getCell('J').value,
        owner: row.getCell('K').formula ? row.getCell('K').result : row.getCell('K').value,
      });
    }
  });

  return parsedData;
}
