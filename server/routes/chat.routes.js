import express from "express";
import { sendMsg ,getList,getChatHistory} from "../controllers/chat.controller.js";



const router = express.Router();

router.post("/sendmsg", sendMsg);
router.post("/getlist", getList);
router.post("/getChatHistory",getChatHistory);


export default router;