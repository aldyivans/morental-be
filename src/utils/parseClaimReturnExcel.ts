// parseClaimReturnExcel.ts
import * as Excel from 'exceljs';
import { Stream } from 'stream';

export async function parseClaimReturnExcel(data: Buffer): Promise<any[]> {
  const workbook = new Excel.Workbook();
  const readableStream = new Stream.PassThrough();
  readableStream.end(data);

  const worksheet = await workbook.xlsx.read(readableStream).then(() => workbook.getWorksheet(1));

  const parsedData = [];
  worksheet.eachRow((row, rowNumber) => {
    if (rowNumber !== 1) {
      parsedData.push({
        rowNumber,
        fullname: row.getCell('A').formula ? row.getCell('A').result : row.getCell('A').value,
        phoneNumber: row.getCell('B').formula ? row.getCell('B').result : row.getCell('B').value,
        receiptNumber: row.getCell('C').formula ? row.getCell('C').result : row.getCell('C').value,
        deliveryService: row.getCell('D').formula ? row.getCell('D').result : row.getCell('D').value,
        deliveryDate: row.getCell('E').formula ? row.getCell('E').result : row.getCell('E').value
      });
    }
  });

  return parsedData;
}
