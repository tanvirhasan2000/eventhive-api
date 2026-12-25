import app from "./app.js"
import { initDB } from "./config/db.js"
import { config } from "./config/env.js"




const main=async()=>{
    // db initialize
     initDB();
    app.listen(config.port, () => {
  console.log(`Example app listening on port ${config.port}`)
})
}
main();