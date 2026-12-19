import app from "./app.js"
import { config } from "./config/env.js"




const main=async()=>{
    // db initialize 
    app.listen(config.port, () => {
  console.log(`Example app listening on port ${config.port}`)
})
}
main();