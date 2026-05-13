import { Injectable } from '@nestjs/common';
import * as AWS from 'aws-sdk';
import axios from 'axios';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class S3Service {
  private s3: AWS.S3

  constructor(private configService: ConfigService) {
    AWS.config.update({
      region: this.configService.get<string>('AWS_REGION'),
      credentials: {
        accessKeyId: this.configService.get<string>('AWS_ACCESS_KEY_ID'),
        secretAccessKey: this.configService.get<string>('AWS_SECRET_ACCESS_KEY')
      },
    });

    this.s3 = new AWS.S3({
      endpoint: this.configService.get<string>('AWS_ENDPOINT')
    });
    // this.s3 = new AWS.S3();
  }

  async generatePresignedUrl(key: string, contentType: string): Promise<string> {
    const params = {
      Bucket: this.configService.get<string>('S3_BUCKET'),
      Key: key,
      ContentType: contentType,
      ACL: 'public-read',
      Expires: 60, // in seconds,
      ContentDisposition: "inline"
    };

    const url = await this.s3.getSignedUrlPromise('putObject', params);

    return url;
  }

  async deleteObject(key: string) {
    const params = {
      Bucket: this.configService.get<string>('S3_BUCKET'),
      Key: key
    };

    return await this.s3.deleteObject(params).promise()
  }

  emptyBucket(folder: string, callback: (error?: Error) => void) {
    const params = {
      Bucket: this.configService.get<string>('S3_BUCKET'),
      Prefix: folder + '/',
    };

    this.s3.listObjects(params, (err, data) => {
      if (err) return callback(err);

      if (data.Contents.length === 0) return callback();

      const deleteParams = {
        Bucket: this.configService.get<string>('S3_BUCKET'),
        Delete: { Objects: [] },
      };

      data.Contents.forEach((content) => {
        deleteParams.Delete.Objects.push({ Key: content.Key });
      });

      this.s3.deleteObjects(deleteParams, (deleteErr, deleteData) => {
        if (deleteErr) return callback(deleteErr);

        if (deleteData.Deleted.length) {
          this.emptyBucket(folder, callback);
        } else {
          callback();
        }
      });
    });
  }


  async uploadFileToS3(url: string, fileStream: Buffer, contentType: string): Promise<void> {
    try {
      await axios.put(url, fileStream, {
        headers: {
          'Content-Type': contentType,
        },
        maxBodyLength: Infinity,
      });
    } catch (error) {
      console.error('Axios error:', error.response?.data || error.message || error);
      throw error;
    }
  }
}
