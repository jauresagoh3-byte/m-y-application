const morceaux = [

{
titre:"Papaoutai",
artiste:"Stromae",
fichier:"musiques/papaoutai.mp3"
},

{
titre:"Dernière danse",
artiste:"Indila",
fichier:"musiques/derniere-danse.mp3"
},

{
titre:"Marée basse",
artiste:"Camille Auriol",
fichier:"musiques/maree-basse.mp3"
}

];



let index = 0;
let enLecture = false;



const titre = document.getElementById("titre");
const artiste = document.getElementById("artiste");

const audio = document.getElementById("audioPlayer");

const playBtn = document.getElementById("playBtn");
const playIcon = document.getElementById("playIcon");

const nextBtn = document.getElementById("nextBtn");
const prevBtn = document.getElementById("prevBtn");

const micro = document.getElementById("micButton");
const status = document.getElementById("status");





function afficherMusique(){


let musique = morceaux[index];


titre.textContent = musique.titre;

artiste.textContent = musique.artiste;


audio.src = musique.fichier;


}





function jouer(){


audio.play();

enLecture=true;

playIcon.innerHTML =
'<rect x="6" y="5" width="4" height="14"/><rect x="14" y="5" width="4" height="14"/>';

}



function pause(){


audio.pause();

enLecture=false;


playIcon.innerHTML =
'<path d="M8 5v14l11-7z"/>';


}





playBtn.onclick=()=>{


if(enLecture){

pause();

}

else{

jouer();

}

};






nextBtn.onclick=()=>{


index++;

if(index>=morceaux.length){

index=0;

}


afficherMusique();

jouer();


};






prevBtn.onclick=()=>{


index--;

if(index<0){

index=morceaux.length-1;

}


afficherMusique();

jouer();


};






/*
==================================
RECONNAISSANCE VOCALE
==================================
*/


const SpeechRecognition =
window.SpeechRecognition ||
window.webkitSpeechRecognition;



if(SpeechRecognition){



const reconnaissance = new SpeechRecognition();


reconnaissance.lang="fr-FR";

reconnaissance.continuous=true;

reconnaissance.interimResults=false;



reconnaissance.onstart=()=>{


status.textContent="écoute active";


};



reconnaissance.onerror=()=>{


status.textContent="erreur micro";


};





reconnaissance.onend=()=>{


status.textContent="redémarrage écoute";


reconnaissance.start();


};





reconnaissance.onresult=(event)=>{


let parole =

event.results[event.results.length-1][0]
.transcript
.toLowerCase();



console.log("Commande :",parole);



chercherMusique(parole);



};





micro.onclick=()=>{


reconnaissance.start();


};




reconnaissance.start();



}

else{


status.textContent=
"Micro non compatible";


}






function chercherMusique(commande){



for(let i=0;i<morceaux.length;i++){



let musique=morceaux[i];


let recherche =

(musique.titre+
" "+
musique.artiste)
.toLowerCase();




if(

commande.includes(musique.titre.toLowerCase())

||

commande.includes(musique.artiste.toLowerCase())

){


index=i;


afficherMusique();

jouer();


status.textContent=
"Lecture : "+musique.titre;


return;


}



}



status.textContent=
"Musique introuvable";


}





afficherMusique();
package com.tonapplication.assistantmusical;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.RecognitionListener;
import android.widget.Button;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.core.app.ActivityCompat;

import java.util.ArrayList;


public class MainActivity extends AppCompatActivity {


    TextView titre;
    TextView artiste;
    TextView statut;

    Button play;
    Button suivant;
    Button precedent;


    boolean lecture = false;


    MusicPlayer musicPlayer;



    @Override
    protected void onCreate(Bundle savedInstanceState) {

        super.onCreate(savedInstanceState);

        setContentView(R.layout.activity_main);



        titre = findViewById(R.id.titre);

        artiste = findViewById(R.id.artiste);

        statut = findViewById(R.id.statut);


        play = findViewById(R.id.play);

        suivant = findViewById(R.id.suivant);

        precedent = findViewById(R.id.precedent);



        musicPlayer = new MusicPlayer(this);



        demanderPermissions();



        lancerReconnaissance();



        play.setOnClickListener(v -> {


            if(lecture){

                musicPlayer.pause();

                lecture=false;

            }

            else{

                musicPlayer.play();

                lecture=true;

            }


        });



        suivant.setOnClickListener(v -> {

            musicPlayer.next();

        });



        precedent.setOnClickListener(v -> {

            musicPlayer.previous();

        });


    }





    private void demanderPermissions(){


        if(ActivityCompat.checkSelfPermission(
                this,
                Manifest.permission.RECORD_AUDIO)
                != PackageManager.PERMISSION_GRANTED){


            ActivityCompat.requestPermissions(
                    this,
                    new String[]{
                            Manifest.permission.RECORD_AUDIO,
                            Manifest.permission.READ_MEDIA_AUDIO
                    },
                    10
            );

        }


    }





    private void lancerReconnaissance(){


        SpeechRecognizer recognizer =
                SpeechRecognizer.createSpeechRecognizer(this);



        recognizer.setRecognitionListener(
                new RecognitionListener() {


                    @Override
                    public void onResults(Bundle results) {


                        ArrayList<String> phrases =
                                results.getStringArrayList(
                                SpeechRecognizer.RESULTS_RECOGNITION);



                        if(phrases!=null){


                            String commande =
                                    phrases.get(0)
                                    .toLowerCase();


                            analyserCommande(commande);


                        }


                        lancerReconnaissance();


                    }


                    public void onReadyForSpeech(Bundle b){}

                    public void onBeginningOfSpeech(){}

                    public void onRmsChanged(float v){}

                    public void onBufferReceived(byte[] b){}

                    public void onEndOfSpeech(){}

                    public void onError(int i){

                        lancerReconnaissance();

                    }

                    public void onPartialResults(Bundle b){}

                    public void onEvent(int i, Bundle b){}


                });



        Intent intent =
                new Intent(
                RecognizerIntent.ACTION_RECOGNIZE_SPEECH);



        intent.putExtra(
                RecognizerIntent.EXTRA_LANGUAGE,
                "fr-FR");



        recognizer.startListening(intent);


    }





    private void analyserCommande(String commande){



        statut.setText("Commande : "+commande);



        if(commande.contains("pause")){


            musicPlayer.pause();

        }



        else if(commande.contains("suivant")){


            musicPlayer.next();

        }



        else if(commande.contains("reprend")){


            musicPlayer.play();

        }



        else{


            musicPlayer.rechercher(commande);


        }


    }


}