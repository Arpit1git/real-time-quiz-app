import {createBrowserRouter} from 'react-router';
import Login from './feature/auth/pages/Login.tsx'
import Register from './feature/auth/pages/Register.tsx';
import GenerateQuizByAi from './feature/quiz/pages/GenerateQuizByAi.tsx';
import PreviewQuiz from './feature/quiz/pages/PreviewQuiz.tsx';
import MyQuizzes from './feature/quiz/pages/MyQuizzes.tsx';
import StudentJoin from './feature/quiz/pages/StudentJoin.tsx';
import  Lobby from './feature/quiz/pages/Lobby.tsx';

const router = createBrowserRouter([
    {
      path:'/login',
      element:(
          <Login />
      )
    },

    {
        path:'/register',
        element:(
              <Register/>
        )
    },
    {
        path:'/GenerateQuizByAi',
        element:(
                 <GenerateQuizByAi/>
        )
    },{
        path:"/PreviewQuiz/:draftID/:quizName",
        element:(
            <PreviewQuiz/>
        )
    },{
        path:"/MyQuizzes",
        element:(
            <MyQuizzes/>
        )
    },{
        path:"/lobby/:pin",
        element:(
            <Lobby/>
        )
    },{
        path:"/join",
        element:(
            <StudentJoin/>
        )
    }
]);

export default router;