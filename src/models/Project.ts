import mongoose, { Document, PopulatedDoc, Schema, Types } from "mongoose";

import Note from "./Note";
import Task, { ITask } from "./Task";
import { IUser } from "./Users";

export type ProjectType = Document & {
	projectName: string;
	clientName: string;
	description: string;
	tasks: PopulatedDoc<ITask & Document>[];
	manager: PopulatedDoc<IUser & Document>;
	team: PopulatedDoc<IUser & Document>[];
};

const ProjectSchema = new Schema({
	projectName: {
		type: String,
		reuired: true,
		trim: true
	},
	clientName: {
		type: String,
		reuired: true,
		trim: true
	},
	description: {
		type: String,
		reuired: true,
		trim: true
	},
	tasks: [
		{
			type: Types.ObjectId,
			ref: "Task"
		}
	],
	manager: {
		type: Types.ObjectId,
		ref: "User",
		required: true
	},
	team: [
		{
			type: Types.ObjectId,
			ref: "User"
		}
	]
},
	{ timestamps: true })

ProjectSchema.pre("deleteOne", { document: true }, async function () {
	const projectId = this._id;
	if (!projectId) return
	const tasks = await Task.find({ project: projectId });

	for (const task of tasks) {
		await Note.deleteMany({ task: task._id });
	}
	await Task.deleteMany({ project: this._id });
})


const Project = mongoose.model<ProjectType>("Project", ProjectSchema);
export default Project;