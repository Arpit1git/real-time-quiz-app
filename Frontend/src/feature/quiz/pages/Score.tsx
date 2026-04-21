import { Diamond } from 'lucide-react';
import type {studentScore} from '../types/indexs.ts';

const Score = ({regd,rank,score,totalParticipaent}:studentScore) => {

   

  return (
    <div className='bg-emerald-600 items-center border-white-100 h-full '>

      
     <div className='flex text-md font-bold'>

         <span>
            totalParticipaent :{totalParticipaent}
         </span>
         
         <span>
            regd:{regd}
         </span>

     </div>

     
   <div className="relative inline-flex items-center justify-center">
      
      
      <Diamond size={112} color="#53ea6c" strokeWidth={1.25} />
      
      
      <span className="absolute text-md font-bold text-slate-800">
             {score}
      </span>

      <span className="absolute text-md font-bold text-slate-800">
                         score
      </span>
      
    </div>

          your rank :{rank}
    </div>
  )
}

export default Score

