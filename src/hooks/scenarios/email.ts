import type { EmailParticipant } from '../useEmailState';

function person(name:string, id:string):EmailParticipant {
  return {id,name,email:name.toLowerCase().replace(/ /g,'.')+'@example.com',redactName:false,redactEmail:false};
}

function exchange(subject:string, from:string, to:string, first:string, reply:string, attachment='') {
  return {
    name:subject, subject, attachment,
    participants:[person(from,'p1'),person(to,'p2')],
    emails:[
      {id:'e1',fromParticipantId:'p1',minutesAgo:83,body:first},
      {id:'e2',fromParticipantId:'p2',minutesAgo:19,body:reply},
    ],
  };
}

export const emailScenarios = [
  exchange('Print proof for the Saturday market','Neha Joshi','Kabir Singh',
    'Hi Kabir,\n\nThe printer sent a new proof this morning. Could you check the stall numbers on the second page? I moved the bread stall closer to the gate after I spoke to Anita.\n\nNeha',
    'Hi Neha,\n\nAll good except the coffee cart. That should be 16, next to the book stall. I can collect the signs on Friday.\n\nKabir','market-map-v3.pdf'),
  exchange('Two more chairs for Sunday','Maya Chen','James Reid',
    'Hi James,\n\nMy parents can make the lunch after all. Is there room to take our booking from six to eight? We’re booked under Chen for 1 pm.\n\nThanks,\nMaya',
    'Hi Maya,\n\nI’ve moved you to the long table by the window. Eight people at 1 pm on Sunday. See you then!\n\nJames'),
  exchange('Photos from the winter show','Tara Desai','Daniel Kim',
    'Daniel,\n\nDo you have a wider shot of the curtain call? The one in the folder cuts off the two kids on the left.\n\nThanks,\nTara',
    'Hi Tara,\n\nI added three more to the same folder. Try frame 208. Everyone’s in it and you can see the whole set.\n\nDaniel'),
  exchange('Studio keys','Aarav Patel','Sofia Martinez',
    'Hi Sofia,\n\nI’ve got the early booking tomorrow. Where should I collect the keys if reception is still closed?\n\nAarav',
    'Hi Aarav,\n\nI’ll be setting up in Studio 2 from half seven. Ring the side bell and I’ll come down.\n\nSofia'),
  exchange('Revised captions for the walking tour','Emma Foster','Nora Bell',
    'Hi Nora,\n\nI checked the archive this afternoon. The old cinema opened in 1936. The date we had was for the extension. Updated captions attached.\n\nEmma',
    'Thanks Emma. I’ve changed the date on the audio script too. We record on Tuesday, so that was good timing.\n\nNora','walking-tour-captions.docx'),
  exchange('Room change for the reading group','Meera Iyer','Dev Nair',
    'Hi Dev,\n\nThe lift is being serviced on Thursday. Can we move the reading group downstairs for one evening? We need twelve seats.\n\nMeera',
    'Hi Meera,\n\nThe garden room is free from 6. I’ve reserved it and put a note on the upstairs door.\n\nDev'),
  exchange('Blue scarf on the coach','Lena Morris','Owen Hart',
    'Hello Owen,\n\nHas anyone handed in a dark blue scarf from yesterday’s trip? I was in the second row behind the driver. There’s a little red tag at one end.\n\nLena',
    'Hi Lena,\n\nYes, our driver found it on the floor. I’ll leave it at the ticket desk in an envelope with your name on it.\n\nOwen'),
  exchange('Friday rehearsal','Kavya Nair','Priya Sharma',
    'Priya,\n\nCould we start with the last scene on Friday? I need to leave by 7 to catch the train home.\n\nKavya',
    'Of course. We’ll do the kitchen scene at 5 and the curtain call straight after. I’ll send the new order to the group.\n\nPriya'),
  exchange('Invoice for May deliveries','Liam Carter','Grace Liu',
    'Hi Grace,\n\nI counted five deliveries in May. The invoice lists six. Could you check whether the return trip on the 14th was included twice?\n\nLiam',
    'Hi Liam,\n\nYou’re right. I’ve removed the extra trip and sent a revised copy. Please use invoice 184B for your records.\n\nGrace'),
  exchange('Library display measurements','Riya Kulkarni','Vikram Sethi',
    'Hi Vikram,\n\nDo you have the inside measurements for the glass case? I want to check that the open atlas will fit before we bring it over.\n\nRiya',
    'Hi Riya,\n\nIt’s 94 cm wide and 58 cm deep. Allow a couple of centimetres either side for the brackets. I’m around after lunch if you want to try it.\n\nVikram'),
];
