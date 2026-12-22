import type { Request, Response, NextFunction } from "express";
import { deleteMediaService, presignUpload, registerMedia } from "../services/uploads.service";
import {listMediaByEventServices, patchMediaService} from "../services/uploads.service"


export async function presigned(req: Request, res: Response, next: NextFunction){
    try{
        const user = (req as any).user;
        if(!user?.id){
           return res.status(401).json("Please sign in to upload")
        }

        const {prefix = "avatars", contentType, ext} = req.body || {};
        if (!contentType) return res.status(422).json({ error: "contentType required" });

        // Only allow image uploads, and only allow admins to upload into the events folder.
        const allowedImageTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
        const allowedVideoTypes = ["video/mp4", "video/webm", "video/quicktime"];
        const allowedTypes = prefix === "events" ? [...allowedImageTypes, ...allowedVideoTypes] : allowedImageTypes;
        if (typeof contentType !== "string" || !allowedTypes.includes(contentType.toLowerCase())) {
            return res.status(422).json({ error: "Unsupported contentType" });
        }
        if (prefix !== "avatars" && prefix !== "events") {
            return res.status(422).json({ error: "prefix must be avatars or events" });
        }
        if (prefix === "events" && user.role !== "ADMIN") {
            return res.status(403).json({ error: "Forbidden, insufficient role" });
        }
        // An empty ext is allowed: the web client sends "" when the file name has no extension.
        if (ext !== undefined && ext !== "" && (typeof ext !== "string" || !/^[a-z0-9.]{1,10}$/i.test(ext))) {
            return res.status(422).json({ error: "Invalid file extension" });
        }
        const data = await presignUpload({
            prefix,
            contentType,
            ext,
            userId: user.id
        })
    res.json(data);

    }catch(err){
        next(err)
    }
}

export async function registerEventMedia(req: Request, res: Response, next: NextFunction){
    try{
        const {params, body} = (req as any).validated ?? {params: req.params, body: req.body};
        const media = await registerMedia({
            eventId: params.eventId,
            fileKey: body.fileKey,
            type: body.type,
            title: body.title
        })
        res.status(201).json(media)
    }catch(err){
        next(err)
    }
}

// list all media
export async function listEventMedia(req: Request, res: Response, next: NextFunction){
    try{
        const {eventId}=(req as any).validated.params ?? req.params;
        const items = await listMediaByEventServices(eventId);
        // cache
        res.setHeader("Cache-Control", "public, max-age=60");
        return res.json({items})
    }catch(err){
        next(err)
    }
}

export async function patchEventMedia(req: Request, res: Response, next: NextFunction){
    try{
        const {body, params}=(req as any).validated ?? {params: req.params, body: req.body};
        const updated = await patchMediaService(params.mediaId, body);
        res.json(updated)
    }catch(err){
        next(err)
    }
}

export async function removeEventMedia(req: Request, res: Response, next: NextFunction){
    try{
        const {mediaId}=(req as any).validated.params ?? req.params;
        const result = await deleteMediaService(mediaId);
        return res.status(204).send(); 
    }catch(err){
        next(err)
    }
}
