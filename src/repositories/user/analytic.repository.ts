import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, PipelineStage } from "mongoose";
import { Analytic, AnalyticDocument } from "../../data/user/analytic/schema";
import { AnalyticDto } from "src/data/user/analytic/dto";

@Injectable()
export class AnalyticRepository {
  constructor(@InjectModel(Analytic.name) private analyticModel: Model<AnalyticDocument>) { }

  async findById(owner: string): Promise<AnalyticDocument[]> {
    const analytics = await this.analyticModel.find({ owner });

    return analytics
  }

  async create(analytic: AnalyticDto): Promise<AnalyticDocument> {
    const newAnalytic = new this.analyticModel({
      ...analytic,
      createdAt: new Date().toISOString()
    });

    return newAnalytic.save()
  }

  async getList({
    filter,
    fromDate,
    toDate
  }: {
    filter: {
      type?: string;
      action?: string;
      refId?: string;
    };
    fromDate?: string;
    toDate?: string;
  }): Promise<{ data: AnalyticDocument[]; total: number }> {
    let query: any = {};

    if (fromDate && toDate) {
      query = {
        ...query,
        createdAt: {
          $gte: new Date(fromDate).toISOString(),
          $lte: new Date(toDate).toISOString()
        }
      }
    } else if (fromDate) {
      query = {
        ...query,
        createdAt: { $gte: new Date(fromDate).toISOString() }
      }
    } else if (toDate) {
      query = {
        ...query,
        createdAt: { $lte: new Date(toDate).toISOString() }
      }
    }

    query = {
      ...filter,
      ...query
    }

    const pipeline: PipelineStage[] = [
      { $match: query },
    ];

    const [data, countResult] = await Promise.all([
      this.analyticModel.aggregate(pipeline).exec(),
      this.analyticModel.count().exec()
    ]);

    const total = countResult;

    return { data, total };
  }

  async countAll(): Promise<number> {
    return this.analyticModel.countDocuments().exec();
  }
}
