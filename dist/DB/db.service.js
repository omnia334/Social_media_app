"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.findOneAndUpdate = exports.createOne = exports.find = exports.findOne = void 0;
const findOne = async ({ model, select = "", filter = {}, options = {} }) => {
    let query = model.findOne(filter);
    if (select)
        query = query.select(select);
    if (options.populate) {
        query = query.populate(options.populate);
    }
    if (options.lean) {
        query = query.lean();
    }
    return await query.exec();
};
exports.findOne = findOne;
const find = async ({ model, filter = {}, select = "", options = {} }) => {
    let query = model.find(filter).select(select);
    if (options.populate)
        query = query.populate(options.populate);
    if (options.skip)
        query = query.skip(options.skip);
    if (options.limit)
        query = query.limit(options.limit);
    if (options.lean)
        query = query.lean();
    return await query.exec();
};
exports.find = find;
const createOne = async ({ model, data, options = {} }) => {
    const [doc] = await model.create([data], options);
    return doc || null;
};
exports.createOne = createOne;
const findOneAndUpdate = async ({ model, filter = {}, update, options = {} }) => {
    return await model.findOneAndUpdate(filter, { ...update, $inc: { __v: 1 } }, {
        new: true,
        runValidators: true,
        ...options
    });
};
exports.findOneAndUpdate = findOneAndUpdate;
